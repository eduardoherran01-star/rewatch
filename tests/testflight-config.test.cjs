const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/ios-testflight.yml'), 'utf8');
const installer = fs.readFileSync(path.join(root, 'scripts/prepare-ios-signing.rb'), 'utf8');

test('TestFlight distribution only supports an explicit authorized manual run', () => {
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /inputs\.confirmation == 'UPLOAD'/);
  assert.match(workflow, /github\.ref == 'refs\/heads\/development'/);
  assert.doesNotMatch(workflow, /\n  (?:push|pull_request|schedule):/);
  assert.match(workflow, /environment: testflight/);
});

test('separate provisioning profiles are required for app and extension', () => {
  for (const name of ['IOS_APPSTORE_PROFILE_BASE64','IOS_SHARE_PROFILE_BASE64','IOS_DISTRIBUTION_P12_BASE64','IOS_DISTRIBUTION_P12_PASSWORD','ASC_API_KEY_P8_BASE64']) {
    assert.ok(workflow.includes('secrets.'+name), name+' must be configured as a secret');
  }
  assert.match(workflow, /group\.com\.rewatch\.app/);
  assert.match(workflow, /com\.rewatch\.app\.share/);
  assert.match(installer, /ShareExtension/);
  assert.match(installer, /PROVISIONING_PROFILE_SPECIFIER/);
  assert.match(installer, /CODE_SIGN_STYLE/);
});

test('testflight workflow builds and tests before upload and does not archive signed IPA to GitHub', () => {
  assert.ok(workflow.indexOf('swift test') < workflow.indexOf('xcrun altool --upload-app'));
  assert.ok(workflow.indexOf('npm test') < workflow.indexOf('xcrun altool --upload-app'));
  assert.match(workflow, /xcodebuild -exportArchive/);
  assert.doesNotMatch(workflow, /actions\/upload-artifact/);
});
