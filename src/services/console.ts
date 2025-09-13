'use server';
//import { Groq } from 'groq-sdk';

declare global {
	var System: {
		out: {
			println: (...args: any[]) => void;
			debug: (text: string) => void;
		};
	};
}

//const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

/*async function getGroqChatCompletion(content: string) {
	return groq.chat.completions.create({
		messages: [
			{
				role: 'user',
				content,
			},
		],
		model: 'deepseek-r1-distill-llama-70b',
	});
}*/

const SystemVar = {
	out: {
		println(...args: any[]) {
			console.log(...args);
		},
		debug: async (message: string) => {
			// if (message && message !== '{}') {
			// 	const chatCompletion = await getGroqChatCompletion(
			// 		message as string
			// 	);
			// 	const text = chatCompletion.choices[0]?.message?.content;
			// 	if (text) {
			// 		console.log(message, +'\n\n\n', text?.split('</think>')[1]);
			// 	} else console.log(message);
			// }
			console.log(message);
		},
	},
};

if (typeof globalThis !== 'undefined' && !globalThis.System) {
	globalThis.System = SystemVar;
}

export {};
