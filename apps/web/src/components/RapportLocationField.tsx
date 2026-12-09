import {TextInput} from '@mantine/core';

export const RAPPORT_LOCATION_LABEL='Ort / Örtlichkeit';
export const RAPPORT_LOCATION_MAX_LENGTH=200;

export function RapportLocationField({value,onChange,disabled}:{value:string;onChange:(value:string)=>void;disabled?:boolean}){
  return <TextInput label={RAPPORT_LOCATION_LABEL+' (optional)'} placeholder="z. B. Friedhof Otterberg"
    value={value} onChange={e=>onChange(e.currentTarget.value)} disabled={disabled}
    maxLength={RAPPORT_LOCATION_MAX_LENGTH} size="lg" autoComplete="off"/>;
}
