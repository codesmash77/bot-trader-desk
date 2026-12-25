export function updateIndicator(text){
 switch(text){
 case 'Up to date · offline ready':return {label:'Current',tone:'ready'};
 case 'Verified update ready · refresh when idle':return {label:'Pending',tone:'ready'};
 case 'New build ready · finish current simulation':return {label:'Pending',tone:'ready'};
 case 'Verified offline package · attaching when idle':return {label:'Attaching',tone:'ready'};
 case 'Offline · simulation available':return {label:'Offline',tone:'warning'};
 case 'Update check deferred · retrying automatically':return {label:'Deferred',tone:'warning'};
 case 'Offline support unavailable':case 'Offline installation unavailable':return {label:'Unavailable',tone:'warning'};
 default:return {label:'Checking',tone:'idle'};
 }
}
