#include <algorithm>
#include <array>
#include <chrono>
#include <cstdint>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <string>
#include <tuple>
#include <unordered_map>
#include <utility>
#include <vector>

// Exact solver for src/utils/quantum.ts at git d3efc1679f769e0528cfd2083653f69b50f0c033.
// Values are from X's point of view: -1 O win, 0 draw, +1 X win.

using namespace std;

struct State {
  uint8_t move = 0;
  array<uint8_t, 9> board{}; // cell -> move id, zero if uncollapsed
  array<uint8_t, 10> ea{};   // active edge endpoint; 255 when inactive
  array<uint8_t, 10> eb{};
  State() { ea.fill(255); eb.fill(255); }
};

struct Key {
  uint64_t lo = 0, hi = 0;
  bool operator==(const Key &o) const { return lo == o.lo && hi == o.hi; }
  bool operator<(const Key &o) const { return hi != o.hi ? hi < o.hi : lo < o.lo; }
};
struct KeyHash {
  size_t operator()(const Key &k) const {
    uint64_t x = k.lo ^ (k.hi + 0x9e3779b97f4a7c15ULL + (k.lo << 6) + (k.lo >> 2));
    x ^= x >> 30; x *= 0xbf58476d1ce4e5b9ULL;
    x ^= x >> 27; x *= 0x94d049bb133111ebULL;
    return size_t(x ^ (x >> 31));
  }
};

enum Flag : uint8_t { EXACT = 0, LOWER = 1, UPPER = 2 };
struct Entry { int16_t value; uint8_t flag; uint8_t best; };

static unordered_map<Key, Entry, KeyHash> tt;
static bool depth_metric = false;
static bool simultaneous_draw = false;
static int low_bound() { return depth_metric ? -10000 : -2; }
static int high_bound() { return depth_metric ? 10000 : 2; }
static uint64_t calls = 0, terminals = 0, hits = 0, cutoffs = 0, stores = 0;
static uint64_t collapse_nodes = 0, generated = 0;
static const int lines_[8][3] = {
  {0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}
};

static array<array<uint8_t,9>,8> make_syms() {
  array<array<uint8_t,9>,8> out{};
  for (int f=0; f<8; ++f) for (int i=0; i<9; ++i) {
    int r=i/3,c=i%3,x=0,y=0;
    switch(f) {
      case 0:x=r;y=c;break; case 1:x=c;y=2-r;break;
      case 2:x=2-r;y=2-c;break; case 3:x=2-c;y=r;break;
      case 4:x=r;y=2-c;break; case 5:x=2-r;y=c;break;
      case 6:x=c;y=r;break; default:x=2-c;y=2-r;break;
    }
    out[f][i]=uint8_t(3*x+y);
  }
  return out;
}
static const auto syms = make_syms();

static inline void putbits(Key &k, int &bit, uint64_t value, int n) {
  if (bit < 64) {
    k.lo |= value << bit;
    if (bit + n > 64) k.hi |= value >> (64-bit);
  } else k.hi |= value << (bit-64);
  bit += n;
}

static Key key_of(const State &s) {
  Key best{~0ULL,~0ULL};
  for (const auto &tr : syms) {
    Key k{}; int bit=0;
    array<uint8_t,9> b{};
    for (int c=0;c<9;++c) b[tr[c]]=s.board[c];
    for (int c=0;c<9;++c) putbits(k,bit,b[c],4);
    for (int id=1;id<=9;++id) {
      int code=0;
      if (id<=s.move && s.ea[id]!=255) {
        int a=tr[s.ea[id]], z=tr[s.eb[id]]; if (a>z) swap(a,z);
        code=1 + a*9 + z; // 1..81, but legal unordered codes fit in 7 bits
      }
      putbits(k,bit,code,7);
    }
    if (k<best) best=k;
  }
  return best;
}

static int outcome(const State &s) {
  // 2 means nonterminal. Match quantum.ts: each player's earliest line, then earliest overall.
  bool any=false, has_x=false, has_o=false; array<int,3> bestv{99,99,99}; int bestp=0;
  for (auto &ln : lines_) {
    int a=s.board[ln[0]],b=s.board[ln[1]],c=s.board[ln[2]];
    if (!a || !b || !c) continue;
    int pa=a&1,pb=b&1,pc=c&1; // odd ids X
    if (pa!=pb || pb!=pc) continue;
    if(pa)has_x=true;else has_o=true;
    array<int,3> v{a,b,c}; sort(v.begin(),v.end(),greater<int>());
    if (!any || v<bestv) { any=true;bestv=v;bestp=pa?1:-1; }
  }
  if (simultaneous_draw && has_x && has_o) return 0;
  if (any) return bestp;
  for (int c=0;c<9;++c) if (!s.board[c]) return 2;
  return 0;
}

static int scored_outcome(const State &s) {
  int o=outcome(s);
  if(o==2 || o==0 || !depth_metric) return o;
  return o*(20-int(s.move));
}

static bool path_forest(const State &s, int src, int dst, vector<int> &nodes, vector<int> &edges) {
  array<int,9> pn,pe; pn.fill(-1);pe.fill(-1); array<uint8_t,9> seen{};
  vector<int> stack{src}; seen[src]=1;
  while(!stack.empty()) {
    int u=stack.back();stack.pop_back(); if(u==dst)break;
    for(int id=1;id<=s.move;++id) if(s.ea[id]!=255) {
      int v=-1;if(s.ea[id]==u)v=s.eb[id];else if(s.eb[id]==u)v=s.ea[id];
      if(v>=0&&!seen[v]){seen[v]=1;pn[v]=u;pe[v]=id;stack.push_back(v);}
    }
  }
  if(!seen[dst])return false;
  for(int u=dst;;u=pn[u]){nodes.push_back(u);if(u==src)break;edges.push_back(pe[u]);}
  reverse(nodes.begin(),nodes.end());reverse(edges.begin(),edges.end());return true;
}

static vector<int> component(const State &s, int src) {
  array<uint8_t,9> seen{};seen[src]=1;vector<int> st{src},out;
  while(!st.empty()) {int u=st.back();st.pop_back();out.push_back(u);
    for(int id=1;id<=s.move;++id)if(s.ea[id]!=255){int v=-1;if(s.ea[id]==u)v=s.eb[id];else if(s.eb[id]==u)v=s.ea[id];if(v>=0&&!seen[v]){seen[v]=1;st.push_back(v);}}
  }
  return out;
}

static State collapse(const State &cyclic, const vector<int> &cycle, const vector<int> &cycle_edges, int dir) {
  State t=cyclic; array<int,9> land;land.fill(-1); array<uint8_t,10> iscycle{};
  int k=cycle.size();
  for(int i=0;i<k;++i){int target=dir==0?cycle[(i+1)%k]:cycle[i];land[target]=cycle_edges[i];iscycle[cycle_edges[i]]=1;}
  array<uint8_t,9> occupied{}; vector<int> q;
  for(int c:cycle){occupied[c]=1;q.push_back(c);}
  for(size_t qi=0;qi<q.size();++qi){int u=q[qi];
    for(int id=1;id<=t.move;++id)if(t.ea[id]!=255&&!iscycle[id]){int v=-1;if(t.ea[id]==u)v=t.eb[id];else if(t.eb[id]==u)v=t.ea[id];if(v>=0&&!occupied[v]){land[v]=id;occupied[v]=1;q.push_back(v);}}
  }
  auto comp=component(t,cycle[0]);
  array<uint8_t,9> incomp{};for(int c:comp){incomp[c]=1;t.board[c]=uint8_t(land[c]);}
  for(int id=1;id<=t.move;++id)if(t.ea[id]!=255&&incomp[t.ea[id]]&&incomp[t.eb[id]])t.ea[id]=t.eb[id]=255;
  return t;
}

static int solve(const State &s, int alpha, int beta);

static int child_value(const State &s, int a, int b, int alpha, int beta) {
  State t=s; int id=++t.move; t.ea[id]=uint8_t(a);t.eb[id]=uint8_t(b); ++generated;
  vector<int> cyc, path_edges;
  State prior=s;
  if(!path_forest(prior,a,b,cyc,path_edges)) return solve(t,alpha,beta);
  ++collapse_nodes; path_edges.push_back(id);
  // The non-closer owns this choice and the following placement.
  bool chooser_max = (id%2==1); // after odd X close, O chooses => false; after even O close, X => true
  chooser_max = !chooser_max;
  int v=chooser_max?low_bound():high_bound();
  for(int dir=0;dir<2;++dir){
    State c=collapse(t,cyc,path_edges,dir); int terminal=scored_outcome(c);
    int cv=terminal==2?solve(c,alpha,beta):terminal;
    if(chooser_max){v=max(v,cv);alpha=max(alpha,v);}else{v=min(v,cv);beta=min(beta,v);}
    if(alpha>=beta){++cutoffs;break;}
  }
  return v;
}

static int move_heuristic(const State &s, int a, int b) {
  // Exactness-independent ordering: cycle closures first, then center/corners.
  vector<int> n,e; int score=path_forest(s,a,b,n,e)?1000:0;
  auto cellscore=[](int c){return c==4?9:((c%2)==0?4:1);};
  return score+cellscore(a)+cellscore(b);
}

static int solve(const State &s, int alpha, int beta) {
  ++calls;
  int terminal=scored_outcome(s);if(terminal!=2){++terminals;return terminal;}
  Key k=key_of(s); int alpha0=alpha,beta0=beta; uint8_t ttbest=255;
  auto it=tt.find(k);
  if(it!=tt.end()){
    ++hits;const Entry &e=it->second;ttbest=e.best;
    if(e.flag==EXACT)return e.value;if(e.flag==LOWER)alpha=max(alpha,int(e.value));else beta=min(beta,int(e.value));
    if(alpha>=beta)return e.value;
  }
  vector<int> open;for(int c=0;c<9;++c)if(!s.board[c])open.push_back(c);
  bool maximizing=(s.move%2==0); int best=maximizing?low_bound():high_bound(); uint8_t bestm=255;
  if(open.size()==1){
    State t=s;int id=++t.move;t.board[open[0]]=uint8_t(id);best=scored_outcome(t);++generated;
  } else {
    vector<pair<int,uint8_t>> moves;
    for(size_t i=0;i<open.size();++i)for(size_t j=i+1;j<open.size();++j){int a=open[i],b=open[j];uint8_t enc=uint8_t(a*9+b);int h=move_heuristic(s,a,b);if(enc==ttbest)h+=10000;moves.push_back({-h,enc});}
    sort(moves.begin(),moves.end());
    for(auto [neg,enc]:moves){int a=enc/9,b=enc%9;int v=child_value(s,a,b,alpha,beta);
      if((maximizing&&v>best)||(!maximizing&&v<best)){best=v;bestm=enc;}
      if(maximizing)alpha=max(alpha,best);else beta=min(beta,best);
      if(alpha>=beta){++cutoffs;break;}
    }
  }
  Entry e{int16_t(best),EXACT,bestm};if(best<=alpha0)e.flag=UPPER;else if(best>=beta0)e.flag=LOWER;
  tt[k]=e;++stores;return best;
}

static char result_char(int v){return v>0?'X':v<0?'O':'D';}
static void print_stats(double sec){cerr<<"seconds="<<fixed<<setprecision(3)<<sec<<" calls="<<calls<<" generated="<<generated<<" terminals="<<terminals<<" tt="<<tt.size()<<" hits="<<hits<<" cutoffs="<<cutoffs<<" collapseNodes="<<collapse_nodes<<"\n";}

static int exact_child(const State &s, int a, int b, int *chosen_dir=nullptr) {
  State t=s;int id=++t.move;t.ea[id]=uint8_t(a);t.eb[id]=uint8_t(b);
  vector<int> cyc,edges;if(!path_forest(s,a,b,cyc,edges))return solve(t,low_bound(),high_bound());
  edges.push_back(id);bool maxchooser=(id%2==0);int best=maxchooser?low_bound():high_bound(),bdir=0;
  for(int dir=0;dir<2;++dir){State c=collapse(t,cyc,edges,dir);int term=scored_outcome(c);int v=term==2?solve(c,low_bound(),high_bound()):term;
    if((maxchooser&&v>best)||(!maxchooser&&v<best)){best=v;bdir=dir;}
  }
  if(chosen_dir)*chosen_dir=bdir;return best;
}

static void print_state(const State &s) {
  cout<<"  board";for(int c=0;c<9;++c)cout<<" "<<(s.board[c]?to_string(s.board[c]):".");
  cout<<" edges";for(int id=1;id<=s.move;++id)if(s.ea[id]!=255)cout<<" "<<id<<":"<<int(s.ea[id])<<int(s.eb[id]);cout<<"\n";
}

static void principal_variation(State s) {
  while(true){int term=outcome(s);if(term!=2){cout<<"terminal "<<result_char(term)<<" score "<<scored_outcome(s)<<" after move "<<int(s.move)<<"\n";print_state(s);return;}
    vector<int> open;for(int c=0;c<9;++c)if(!s.board[c])open.push_back(c);
    bool maxer=s.move%2==0;char player=maxer?'X':'O';
    if(open.size()==1){int id=++s.move;s.board[open[0]]=uint8_t(id);cout<<player<<id<<" forced "<<open[0]<<"\n";continue;}
    int best=maxer?low_bound():high_bound(),ba=-1,bb=-1,bdir=-1;
    vector<tuple<int,int,int>> vals;
    for(size_t i=0;i<open.size();++i)for(size_t j=i+1;j<open.size();++j){int dir=-1,v=exact_child(s,open[i],open[j],&dir);vals.push_back({open[i],open[j],v});
      if((maxer&&v>best)||(!maxer&&v<best)){best=v;ba=open[i];bb=open[j];bdir=dir;}}
    cout<<player<<int(s.move+1)<<" place "<<ba<<bb<<" value "<<result_char(best)<<"("<<best<<"); alternatives";
    int wx=0,dr=0,wo=0;for(auto [a,b,v]:vals){cout<<" "<<a<<b<<":"<<result_char(v)<<"("<<v<<")";if(v>0)++wx;else if(v<0)++wo;else ++dr;}cout<<"; counts X/D/O="<<wx<<"/"<<dr<<"/"<<wo<<"\n";
    State t=s;int id=++t.move;t.ea[id]=uint8_t(ba);t.eb[id]=uint8_t(bb);vector<int> cyc,edges;
    if(!path_forest(s,ba,bb,cyc,edges)){s=t;continue;}
    edges.push_back(id);cout<<"  cycle; "<<(id%2==0?'X':'O')<<" chooses collapse option "<<bdir<<"; option values";
    for(int dir=0;dir<2;++dir){State c=collapse(t,cyc,edges,dir);int ct=scored_outcome(c);int v=ct==2?solve(c,low_bound(),high_bound()):ct;cout<<" "<<dir<<":"<<result_char(v)<<"("<<v<<")";}cout<<"\n";
    s=collapse(t,cyc,edges,bdir);print_state(s);
  }
}

static pair<int,int> winning_placements(const State &s) {
  vector<int> open;for(int c=0;c<9;++c)if(!s.board[c])open.push_back(c);
  int wins=0,total=0;
  if(open.size()==1){State t=s;int id=++t.move;t.board[open[0]]=uint8_t(id);return {scored_outcome(t)>0,1};}
  for(size_t i=0;i<open.size();++i)for(size_t j=i+1;j<open.size();++j){++total;if(exact_child(s,open[i],open[j])>0)++wins;}
  return {wins,total};
}

static void analyze_reply(int a,int b){depth_metric=true;State s;s.move=1;s.ea[1]=0;s.eb[1]=8;++s.move;s.ea[2]=a;s.eb[2]=b;
  int wx=0,dr=0,wo=0;vector<int> open;for(int c=0;c<9;++c)if(!s.board[c])open.push_back(c);
  cout<<"after X1=08 O2="<<a<<b<<"\n";
  for(size_t i=0;i<open.size();++i)for(size_t j=i+1;j<open.size();++j){int v=exact_child(s,open[i],open[j]);cout<<open[i]<<open[j]<<":"<<result_char(v)<<"("<<v<<") ";if(v>0)++wx;else if(v<0)++wo;else ++dr;}
  cout<<"\ncounts X/D/O="<<wx<<"/"<<dr<<"/"<<wo<<"\n";
}

static void second_move_table() {
  depth_metric=true;State s;s.move=1;s.ea[1]=0;s.eb[1]=8;
  for(int a=0;a<9;++a)for(int b=a+1;b<9;++b){
    State t=s;int id=++t.move;t.ea[id]=a;t.eb[id]=b;vector<int> cyc,edges;
    int value=exact_child(s,a,b);cout<<a<<b<<" score="<<value<<" terminalMove="<<(value?20-abs(value):-1);
    if(!path_forest(s,a,b,cyc,edges)){auto [w,n]=winning_placements(t);cout<<" X3Winning="<<w<<"/"<<n;}
    else {edges.push_back(id);cout<<" collapse";for(int dir=0;dir<2;++dir){State c=collapse(t,cyc,edges,dir);int cv=solve(c,low_bound(),high_bound());auto [w,n]=winning_placements(c);cout<<" opt"<<dir<<"="<<cv<<" X3Winning="<<w<<"/"<<n;}}
    cout<<"\n";
  }
}

static uint32_t rng_state=0x6d2b79f5U;
static uint32_t next_rng(){uint32_t x=rng_state;x^=x<<13;x^=x>>17;x^=x<<5;return rng_state=x;}
static void trace_line(int game,int step,const string &action,const State &s){
  int o=outcome(s);cout<<game<<":"<<step<<":"<<action<<":m"<<int(s.move)<<":w"<<(o==2?'N':result_char(o))<<":b";
  for(int c=0;c<9;++c)cout<<(s.board[c]?char('0'+s.board[c]):'.');cout<<":e";
  for(int id=1;id<=s.move;++id)if(s.ea[id]!=255){int a=s.ea[id],b=s.eb[id];if(a>b)swap(a,b);cout<<id<<a<<b<<",";}cout<<"\n";
}
static void trace_games(int games,uint32_t seed){rng_state=seed;
  for(int g=0;g<games;++g){State s;int step=0;trace_line(g,step,"I",s);
    while(outcome(s)==2){vector<int> open;for(int c=0;c<9;++c)if(!s.board[c])open.push_back(c);string action;
      if(open.size()==1){int id=++s.move;s.board[open[0]]=uint8_t(id);action="F"+to_string(open[0]);}
      else {vector<pair<int,int>> pairs;for(size_t i=0;i<open.size();++i)for(size_t j=i+1;j<open.size();++j)pairs.push_back({open[i],open[j]});auto [a,b]=pairs[next_rng()%pairs.size()];
        State prior=s;int id=++s.move;s.ea[id]=a;s.eb[id]=b;vector<int> cyc,edges;action="P"+to_string(a)+to_string(b);
        if(path_forest(prior,a,b,cyc,edges)){int dir=next_rng()%2;edges.push_back(id);s=collapse(s,cyc,edges,dir);action+="C"+to_string(dir);}
      }
      trace_line(g,++step,action,s);
    }
  }
}

int main(int argc,char**argv){
  ios::sync_with_stdio(false);cin.tie(nullptr);
  string mode=argc>1?argv[1]:"root";
  State root;
  auto start=chrono::steady_clock::now();
  if(mode=="root"){
    int v=solve(root,-2,2);cout<<"ROOT "<<result_char(v)<<" value="<<v<<"\n";
  } else if(mode=="openings"){
    const int reps[8][2]={{0,1},{0,2},{0,4},{0,5},{0,8},{1,3},{1,4},{1,7}};
    for(auto &p:reps){State s=root;s.move=1;s.ea[1]=p[0];s.eb[1]=p[1];int v=solve(s,-2,2);cout<<p[0]<<p[1]<<" "<<result_char(v)<<" value="<<v<<"\n";}
  } else if(mode=="one"&&argc==4){
    int a=atoi(argv[2]),b=atoi(argv[3]);root.move=1;root.ea[1]=min(a,b);root.eb[1]=max(a,b);int v=solve(root,-2,2);cout<<a<<b<<" "<<result_char(v)<<" value="<<v<<"\n";
  } else if(mode=="pv"){
    int v=solve(root,-2,2);cout<<"ROOT "<<result_char(v)<<" value="<<v<<"\n";principal_variation(root);
  } else if(mode=="depthroot"){
    depth_metric=true;int v=solve(root,low_bound(),high_bound());cout<<"ROOT "<<result_char(v)<<" score="<<v<<" terminalMove="<<(v?20-abs(v):-1)<<"\n";
  } else if(mode=="depthpv"){
    depth_metric=true;int v=solve(root,low_bound(),high_bound());cout<<"ROOT "<<result_char(v)<<" score="<<v<<" terminalMove="<<(v?20-abs(v):-1)<<"\n";principal_variation(root);
  } else if(mode=="simdraw"){
    simultaneous_draw=true;int v=solve(root,-2,2);cout<<"ROOT "<<result_char(v)<<" value="<<v<<" simultaneousLines=draw\n";
  } else if(mode=="responses"){
    second_move_table();
  } else if(mode=="reply"&&argc==4){
    analyze_reply(atoi(argv[2]),atoi(argv[3]));
  } else if(mode=="trace"){
    int games=argc>2?atoi(argv[2]):10000;uint32_t seed=argc>3?uint32_t(strtoul(argv[3],nullptr,0)):0x6d2b79f5U;trace_games(games,seed);
  } else {cerr<<"usage: solve [root|openings|one a b|pv|depthroot|depthpv|simdraw|responses|reply a b|trace [games seed]]\n";return 2;}
  auto end=chrono::steady_clock::now();print_stats(chrono::duration<double>(end-start).count());
}
