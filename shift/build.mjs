import {build} from 'esbuild'
const shared={bundle:true,minify:true,logLevel:'info'}
await build({...shared,entryPoints:['src/main.ts'],outfile:'game.js',format:'iife',target:'es2020',loader:{'.ts':'tsx'},jsx:'automatic',legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}})
await build({...shared,entryPoints:['src/style.css'],outfile:'style.css'})
