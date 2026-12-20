import {expect,it} from 'vitest';
import {pressPlan} from '../src/ui/pressPlan';

it('主要行動壓深，普通按鍵較輕，細掣只落墨',()=>{
 for(const label of ['確認換上','出手','抽取','應戰'])expect(pressPlan({label})).toMatchObject({scale:.9,tone:'firm',dot:true});
 expect(pressPlan({})).toMatchObject({scale:.92,tone:'light'});
 expect(pressPlan({small:true})).toMatchObject({scale:1,dot:true});
});
it('固定區優先，停用只輕震',()=>{
 expect(pressPlan({stationary:true,primary:true})).toMatchObject({scale:1,dot:false,shake:false});
 expect(pressPlan({disabled:true})).toMatchObject({scale:1,dot:false,shake:true});
});
it('減少動態不渲墨不移動，仍保留輕重聲效',()=>{
 for(const key of [{},{primary:true},{disabled:true},{small:true}]){
  expect(pressPlan({...key,reduced:true})).toMatchObject({scale:1,dot:false,shake:false,tone:pressPlan(key).tone});
 }
});
