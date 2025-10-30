import { defineConfig } from "@solidjs/start/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
	ssr: false,
	vite: {
		esbuild: {
			// Mangle private class props that start with a single undescore
			mangleProps: /^_[^_]/,
			target: "es2024",
		},
		plugins: [tailwindcss()],
	},
});
