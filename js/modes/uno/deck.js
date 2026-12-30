export const series={onepiece:'One Piece',naruto:'Naruto',bleach:'Bleach',jjk:'Jujutsu Kaisen',dragonball:'Dragon Ball',demonslayer:'Demon Slayer',hxh:'Hunter × Hunter',jojo:'JoJo',blackclover:'Black Clover'};
export const marks=['海賊','忍','死神','呪','龍','鬼','狩','奇','黒'];
export const suits=['#f42c39','#20b36c','#ffcb16','#2858d6','#fd67bc','#ff851b','#9851ff','#58caff'];
export const stats=['Luck','Defense','Accuracy','Stamina','Intellect','Technique','Speed','Spirit','Strength','Power'];
export const short=['LCK','DEF','ACC','STA','INT','TEC','SPD','SPR','STR','PWR'];
export const hues=['#ff84ce','#41e29a','#fc8958','#ff505a','#c799ff','#53ceff','#ffce45','#78ffd7','#75a6ff','#ff7e52'];
// Title, symbol, ink stamp, highlight, seconds, gameplay reminder.
export const moves={
 s:['Skip','SKIP','斬','#ff4850',1.32,'Bypass the next player.'],
 r:['Reverse','REV','逆','#58e8e2',1.54,'Change direction. In a duel, play again.'],
 d:['Draw Two','+2','双','#ff9c22',1.52,'Stack another +2 or draw the stack and skip.'],
 w:['Wild','WILD','彩','#ff7fe3',1.65,'Choose the active series.'],
 x:['Wild +4','+4','爆','#bd84ff',1.86,'Choose a series. The next player draws four and skips.'],
 f:['Freeze','ICE','凍','#84ecff',1.95,'The next player loses two turns.'],
 t:['Swap Hands','SWAP','換','#3cffe2',1.78,'Exchange hands with a live opponent unless you finish.'],
 u:['Ultimate','+5','極','#ffd039',2.22,'The next player draws five and skips.'],
 e:['Future Sight','EYE','眼','#d7a4ff',1.98,'See the next hand. Play once more or pass.']
};
export const title=c=>c.k==='a'?stats[c.v]:moves[c.k][0];
export const isWild=c=>c.k==='w'||c.k==='x';
export function deck(roster,keys) {
 return keys.flatMap((sk,s)=>roster[sk].map(([k,v,n,i])=>({sk,s,k,v,n,i,sp:'ftue'.includes(k)})));
}
export const ordinal=n=>n+(['th','st','nd','rd'][n]||'th');
