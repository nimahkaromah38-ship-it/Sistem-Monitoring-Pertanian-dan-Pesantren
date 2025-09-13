const chalk = require('chalk');
require('./src/services/console'); // Pastikan path benar
const next = require('next');
const { createServer } = require('http');
const packageJson = require('./package.json');

const app = next({ dev: process.env.NODE_ENV !== 'production' });
const handle = app.getRequestHandler();
const port: number = 8910;
const next_version = packageJson.dependencies['next'];

app.prepare().then(() => {
	createServer((req: any, res: any) => {
		handle(req, res);
	}).listen(port, () => {
		console.log(
			chalk.bgWhite(
				chalk.black(chalk.bold(`  ▲ Next.js ${next_version}  `))
			),
			chalk.green(`\n\n\n✓ Running on: `),
			chalk.blue(chalk.underline(`http://localhost:${port}`)),
			chalk.green(`\n✓ Environment: `),
			`${process.env.NODE_ENV}\n\n\n`
		);
	});
});
