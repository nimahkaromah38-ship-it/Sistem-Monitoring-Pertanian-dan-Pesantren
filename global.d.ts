declare global {
	var System: {
		out: {
			println: (...args: any[]) => void;
			debug: (text: string) => void;
		};
	};
}

declare module 'filereader' {}

export {};
