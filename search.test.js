import test from 'node:test';
import assert from 'node:assert/strict';
import { searchLines, validateCatalog, validateLines, formatTime } from './search.js';
const source = 'https://example.org/source';
const rows = [
 {episodeId:'s01e02',season:1,episode:2,title:'Episode Two',character:'Kyle',text:'I learned something today.',start:20,end:22,source},
 {episodeId:'s01e01',season:1,episode:1,title:'Episode One',character:'Cartman',text:'I learned a lesson today.',start:10,end:12,source},
 {episodeId:'s02e01',season:2,episode:1,title:'Another Day',character:'Kyle',text:'We learned something new.',start:8,end:11,source}
];
test('returns every partial word match in chronological order',()=>{const found=searchLines(rows,'learned','any');assert.equal(found.length,3);assert.deepEqual(found.map(x=>x.episodeId),['s01e01','s01e02','s02e01']);});
test('exact phrase searches contiguous words only',()=>{assert.equal(searchLines(rows,'learned something','phrase').length,2);assert.equal(searchLines(rows,'learned a something','phrase').length,0);});
test('character search is partial and case insensitive',()=>{assert.equal(searchLines(rows,'car','character').length,1);assert.equal(searchLines(rows,'KYLE','character').length,2);});
test('filters by season and character',()=>{assert.equal(searchLines(rows,'learned','any',{season:1,character:'Kyle'}).length,1);});
test('validates timestamps and source URLs',()=>{assert.equal(validateLines(rows).length,3);assert.throws(()=>validateLines([{...rows[0],end:1}]),/timestamps/);assert.throws(()=>validateLines([{...rows[0],source:'javascript:alert(1)'}]),/source URL/);});
test('accepts lines without timestamps and sorts untimed lines after timed lines in the same episode',()=>{
 const untimed={...rows[1]}; delete untimed.start; delete untimed.end;
 const mixed=[{...rows[1],episode:1,start:20,end:22},untimed,{...rows[1],episode:1,start:5,end:8}];
 assert.equal(validateLines([untimed]).length,1);
 assert.deepEqual(searchLines(mixed,'learned','any').map(line=>line.start ?? null),[5,20,null]);
 assert.throws(()=>validateLines([{...untimed,start:2}]),/both timestamps or neither/);
});
test('requires a documented authorized rights record before catalog import',()=>{
 const catalog={catalogVersion:1,rights:{status:'authorized',authority:'Synthetic test rights holder',permissionReference:'TEST-ONLY',evidenceUrl:'https://example.org/rights',reviewedAt:'2026-01-01'},lines:rows};
 assert.equal(validateCatalog(catalog).length,3);
 assert.throws(()=>validateCatalog({...catalog,rights:{...catalog.rights,status:'pending'}}),/rights.status/);
 assert.throws(()=>validateCatalog({...catalog,rights:{...catalog.rights,evidenceUrl:''}}),/evidenceUrl/);
 assert.throws(()=>validateCatalog({...catalog,rights:{...catalog.rights,evidenceUrl:'http://example.org/rights'}}),/HTTPS/);
});
test('formats timestamps as minutes and seconds',()=>{assert.equal(formatTime(125.9),'2:05');});
