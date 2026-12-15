import { cpSync, existsSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import pg from 'pg'

// PostgreSQL's Windows tools cannot initialize from a non-ASCII installation path.
export class WindowsPostgres {
  constructor(options) { this.options = options; this.native = path.join(path.dirname(options.databaseDir), 'native') }
  async command(name, args) {
    return new Promise((resolve, reject) => {
      const child = spawn(path.join(this.native, 'bin', `${name}.exe`), args, { windowsHide: true, stdio: 'inherit', cwd: this.native })
      child.on('error', reject)
      child.on('exit', code => code === 0 ? resolve() : reject(new Error(`${name} exited ${code}`)))
    })
  }
  async initialise() {
    mkdirSync(path.dirname(this.native), { recursive: true })
    if (!existsSync(this.native)) cpSync('node_modules/@embedded-postgres/windows-x64/native', this.native, { recursive: true })
    const passwordFile = path.join(path.dirname(this.native), 'init-password.txt')
    writeFileSync(passwordFile, this.options.password)
    try { await this.command('initdb', ['-D', this.options.databaseDir, '-U', 'postgres', '--pwfile', passwordFile, '-A', 'scram-sha-256', '--locale=C', '--encoding=UTF8']) } finally { unlinkSync(passwordFile) }
  }
  async start() { await this.command('pg_ctl', ['start', '-D', this.options.databaseDir, '-l', path.join(path.dirname(this.native), 'postgres.log'), '-o', `-p ${this.options.port} -h 127.0.0.1`, '-w']) }
  async stop() { await this.command('pg_ctl', ['stop', '-D', this.options.databaseDir, '-m', 'fast', '-w']) }
  getPgClient(database = 'postgres') { return new pg.Client({ host: '127.0.0.1', port: this.options.port, database, user: 'postgres', password: this.options.password }) }
  async createDatabase() { const client = this.getPgClient(); await client.connect(); await client.query('CREATE DATABASE zhz_website'); await client.end() }
}
