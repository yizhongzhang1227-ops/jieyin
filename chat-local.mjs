import {answer} from './assistant.mjs'
import {readFileSync} from 'node:fs'
try {
 const response=await answer(JSON.parse(readFileSync(0,'utf8')),process.env.SAIG_API_KEY)
 process.stdout.write(response)
} catch {process.exitCode=1}
