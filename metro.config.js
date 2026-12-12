const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

// The Next.js API in backend/ is a separate project with its own
// node_modules (including a different React), so Metro must not read it.
const backendDir = path.join(__dirname, 'backend').replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
const ignoreBackend = new RegExp(`^${backendDir}[\\\\/].*`);

config.resolver.blockList = [].concat(config.resolver.blockList ?? [], ignoreBackend);

// Uniwind must stay the outermost wrapper.
module.exports = withUniwindConfig(config, {
  cssEntryFile: './src/global.css',
  dtsFile: './src/uniwind-types.d.ts',
});
