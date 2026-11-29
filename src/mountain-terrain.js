// Shared deterministic voxel columns for rendering and ragdoll collision.
export function mountainColumns(){const columns=[];for(let side=0;side<4;side++)for(let row=0;row<3;row++)for(let i=0;i<24;i++){const along=-92+i*8,depth=93.6+row*8,height=24;columns.push({x:side<2?(side===0?-depth:depth):along,z:side<2?along:(side===2?-depth:depth),height,size:8});}return columns;}
