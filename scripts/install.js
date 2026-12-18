if (process.platform === 'win32') {
  require('./build-native');
} else {
  console.log('Skipping the Windows-only Discord audio monitor build');
}
