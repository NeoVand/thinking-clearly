int main(){
 atomic<int> next=0;
 auto worker=[&](){int j;while((j=next.fetch_add(1))<720){
   int f=1+j/20,i=j%20; char name[80];
   snprintf(name,sizeof(name),"shots/%d/%02d.png",f,i);
   render(f*100+i,360,360,i<18?2:3,name);
 }};
 vector<thread> pool;
 for(int i=0;i<5;i++)pool.emplace_back(worker);
 for(auto &w:pool)w.join();
}
