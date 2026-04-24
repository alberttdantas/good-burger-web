import xBurger from './xburger.png'
import xEgg from './xeggs.png'
import xBacon from './xbacon.png'
import batatFrita from './batata-frita.jpg'
import refrigerante from './refrigerante.png'
import heroBanner from './principal-01.jpg'
import logo from './logo.png'

import { TipoItem } from '@/types'

export const imagensPorTipo: Record<TipoItem, string> = {
  [TipoItem.XBurger]: xBurger,
  [TipoItem.XEgg]: xEgg,
  [TipoItem.XBacon]: xBacon,
  [TipoItem.BatatFrita]: batatFrita,
  [TipoItem.Refrigerante]: refrigerante,
}

export { heroBanner, logo }
