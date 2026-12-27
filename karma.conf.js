module.exports = (config) =>
  config.set({
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
    ],
    client: { clearContext: false },
    reporters: ['progress', 'kjhtml'],
    browsers: ['Chrome'],
    // For CI: ng test --watch=false --browsers=ChromeCI
    customLaunchers: { ChromeCI: { base: 'ChromeHeadless', flags: ['--no-sandbox'] } },
  });
