// Adapted from Phillip Gavino's sp_code_real_time/inverse_kinematics.py
const d=Math.PI/180, anchor=(r,a,z)=>[r*Math.cos(a*d),r*Math.sin(a*d),z]
export const B=Array.from({length:6},(_,i)=>anchor(200,120*Math.floor(i/2)+(i%2?1:-1)*13.977,101.021))
export const P=[315.217,44.783,75.217,164.783,195.217,284.783].map(a=>anchor(114.3,a,-101.021))
export const rest=Math.hypot(P[0][0]-B[0][0],P[0][1]-B[0][1],554.0375-202.042)
export function solve([x,y,z,a,b,c]){
 const [sa,sb,sc]=[a,b,c].map(t=>Math.sin(t*d)),[ca,cb,cc]=[a,b,c].map(t=>Math.cos(t*d))
 return P.map(([u,v,w],i)=>{
 const j=cc*u-sc*v,k=sc*u+cc*v,h=cb*w-sb*j
 const tip=[x+cb*j+sb*w,y+ca*k-sa*h,z+sa*k+ca*h]
 const [l,m,n]=tip.map((v,t)=>v-B[i][t]),length=Math.hypot(l,m,n)
 const angle=Math.acos(Math.max(-1,Math.min(1,(l*sb-m*sa*cb+n*ca*cb)/length)))/d
 return {tip,length,angle,exceeded:length<rest-.05||length>rest+63.55||angle>40}
 })
}
