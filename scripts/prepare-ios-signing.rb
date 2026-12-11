#!/usr/bin/env ruby
# Configure manual App Store signing only for a generated, ephemeral Xcode project.
# Requires an Apple Developer distribution team and TWO distinct App Store profiles.
require 'xcodeproj'

project_path = 'ios/App/App.xcodeproj'
abort 'Missing generated iOS project' unless File.directory?(project_path)

team = ENV.fetch('IOS_TEAM_ID', '')
app_profile = ENV.fetch('IOS_APP_PROFILE_NAME', '')
share_profile = ENV.fetch('IOS_SHARE_PROFILE_NAME', '')
abort 'Missing IOS_TEAM_ID' unless team.match?(/\A[A-Z0-9]{10}\z/)
abort 'Missing app and ShareExtension profile names' if app_profile.empty? || share_profile.empty?
marketing_version = ENV.fetch('IOS_MARKETING_VERSION', '0.1.0')
build_number = ENV.fetch('GITHUB_RUN_NUMBER', '1')
abort 'Invalid iOS marketing version' unless marketing_version.match?(/\A\d+\.\d+\.\d+\z/)
abort 'Invalid iOS build number' unless build_number.match?(/\A\d+\z/)

project = Xcodeproj::Project.open(project_path)
{
  'App' => ['com.rewatch.app', app_profile],
  'ShareExtension' => ['com.rewatch.app.share', share_profile]
}.each do |name, (bundle_id, profile_name)|
  target = project.targets.find { |t| t.name == name }
  abort "Missing Xcode target: #{name}" unless target
  target.build_configurations.each do |configuration|
    next unless configuration.name == 'Release'
    settings = configuration.build_settings
    settings['DEVELOPMENT_TEAM'] = team
    settings['CODE_SIGN_STYLE'] = 'Manual'
    settings['CODE_SIGN_IDENTITY'] = 'Apple Distribution'
    settings['PROVISIONING_PROFILE_SPECIFIER'] = profile_name
    settings['PRODUCT_BUNDLE_IDENTIFIER'] = bundle_id
    settings['MARKETING_VERSION'] = marketing_version
    settings['CURRENT_PROJECT_VERSION'] = build_number
  end
end

project.save
puts 'Manual Release signing configured for App and ShareExtension (no credentials logged).'
