import {mkdirSync,readFileSync,openSync,writeFileSync,fsyncSync,closeSync,renameSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
export function nodeStorage(directory){
  mkdirSync(directory,{recursive:true});
  const path=name=>{if(!['primary','backup'].includes(name))throw Error('INVALID_SLOT');return join(directory,name+'.json');};
  return {
    read(name){try{return readFileSync(path(name),'utf8');}catch(e){if(e.code==='ENOENT')return null;throw e;}},
    replace(name,text){
      const target=path(name),temp=target+'.tmp';let fd;
      try{
        fd=openSync(temp,'w',0o600);writeFileSync(fd,text,'utf8');fsyncSync(fd);closeSync(fd);fd=undefined;
        renameSync(temp,target);
        if(process.platform!=='win32'){const dir=openSync(directory,'r');try{fsyncSync(dir);}finally{closeSync(dir);}}
      }finally{if(fd!==undefined)closeSync(fd);try{unlinkSync(temp);}catch(e){if(e.code!=='ENOENT')throw e;}}
    }
  };
}
