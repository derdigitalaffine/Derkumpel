import {describe,it,expect} from 'vitest';
import {validDate,target,validateLines,validateQuarterTimes} from './rapport.js';
import {rapportPdf} from './rapportPdf.js';
describe('rapport',()=>{
  it('uses weekday targets and rejects invalid dates',()=>{expect(validDate('2026-02-30')).toBe(false);expect(target('2026-11-26')).toBe(510);expect(target('2026-11-27')).toBe(300);expect(target('2026-11-28')).toBe(0);});
  it('rejects overlaps and missing activity at submission',()=>{const l={id:'abcdefgh',kind:'work' as const,start:'2026-11-26T06:00:00Z',end:'2026-11-26T07:00:00Z',activity:'',order:'',machines:[],materials:[],recordedBy:{id:1,name:'A'},recordedAt:'2026-11-26T07:00:00Z'};expect(()=>validateLines([l],'2026-11-26',true)).toThrow();expect(()=>validateLines([l,{...l,id:'ijklmnop'}],'2026-11-26',false)).toThrow();expect(()=>validateLines([{...l,activity:'Grünpflege'}],'2026-11-26',true)).not.toThrow();});
  it('enforces quarter hours for changed or new lines, preserving unchanged legacy times',()=>{const legacy={start:'2026-11-26T06:07:00Z',end:'2026-11-26T06:22:00Z'};expect(()=>validateQuarterTimes(legacy)).toThrow();expect(()=>validateQuarterTimes(legacy,legacy)).not.toThrow();expect(()=>validateQuarterTimes({...legacy,end:'2026-11-26T06:30:00Z'},legacy)).toThrow();expect(()=>validateQuarterTimes({start:'2026-11-26T06:15:00Z',end:'2026-11-26T06:30:00Z'})).not.toThrow();});
  it('prints the separate location label and value, including multi-page output',()=>{
    const octal=(s:string)=>Array.from(s,c=>'\\'+c.charCodeAt(0).toString(8).padStart(3,'0')).join('');
    const base={start:'2026-11-26T06:00:00Z',end:'2026-11-26T07:00:00Z',kind:'work',activity:'Pflege',order:'A123',machines:[],materials:[]};
    const report={date:'2026-11-26',owner:{name:'Müller'},state:'closed',material:''};
    const pdf=rapportPdf({...report,lines:[{...base,location:'Ölmühle Süd'},{...base,kind:'pause',location:'Nicht drucken'},{...base}]}).toString();
    expect(pdf).toContain('460 482 Tm ('+octal('Ort / Örtlichkeit'));
    expect(pdf).toContain('460 463 Tm ('+octal('Ölmühle Süd'));
    expect(pdf).not.toContain(octal('Nicht drucken'));
    const long=rapportPdf({...report,lines:[...Array(6).fill(base),{...base,location:'W'.repeat(192)+'XEnde'}]}).toString();
    expect(long).toContain('/Count 2');
    expect(long).toContain(octal('XEnde'));
  });
  it('creates a PDF with multiple pages for long reports',()=>{const bytes=rapportPdf({date:'2026-11-26',owner:{name:'Müller'},state:'closed',material:'',lines:Array.from({length:8},()=>({start:'2026-11-26T06:00:00Z',end:'2026-11-26T07:00:00Z',kind:'work',activity:'Grünpflege',order:'',machines:[],materials:[]}))});expect(bytes.toString().startsWith('%PDF-1.4')).toBe(true);expect(bytes.toString()).toContain('/Count 2');});
});
