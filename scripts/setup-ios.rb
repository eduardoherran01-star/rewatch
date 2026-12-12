#!/usr/bin/env ruby
# Integrate ReWatch iOS Share Extension into the generated Capacitor/SPM Xcode project.
# Run after npx cap add ios && npx cap sync ios. No signing keys are used or stored.
require 'fileutils'
require 'xcodeproj'

root = File.expand_path('..', __dir__)
ios = File.join(root, 'ios', 'App')
project_path = File.join(ios, 'App.xcodeproj')
abort 'Missing ios/App/App.xcodeproj: run npx cap add ios --packagemanager SPM' unless File.directory?(project_path)

project = Xcodeproj::Project.open(project_path)
app = project.targets.find { |t| t.name == 'App' }
abort 'Capacitor target App was not found' unless app

# Copy sources to the generated project; source repository stays under native/ios.
app_dir = File.join(ios, 'App')
extension_dir = File.join(ios, 'ShareExtension')
FileUtils.mkdir_p(extension_dir)
{
  'native/ios/App/ReWatchInboxPlugin.swift' => File.join(app_dir, 'ReWatchInboxPlugin.swift'),
  'native/ios/Shared/ReWatchShareQueue.swift' => File.join(app_dir, 'ReWatchShareQueue.swift'),
  'native/ios/Shared/ReWatchShareLink.swift' => File.join(app_dir, 'ReWatchShareLink.swift'),
  'native/ios/App/ReWatchViewController.swift' => File.join(app_dir, 'ReWatchViewController.swift'),
  'native/ios/App/ReWatch.entitlements' => File.join(app_dir, 'ReWatch.entitlements'),
  'native/ios/ShareExtension/ShareViewController.swift' => File.join(extension_dir, 'ShareViewController.swift'),
  'native/ios/ShareExtension/Info.plist' => File.join(extension_dir, 'Info.plist'),
  'native/ios/ShareExtension/ReWatchShare.entitlements' => File.join(extension_dir, 'ReWatchShare.entitlements')
}.each do |source, destination|
  FileUtils.cp(File.join(root, source), destination)
end
# Copy the same shared Swift source to both targets. Hash keys must remain unique.
%w[ReWatchShareQueue.swift ReWatchShareLink.swift].each do |name|
  FileUtils.cp(File.join(root, 'native/ios/Shared', name), File.join(extension_dir, name))
end

# Capacitor 9's SwiftUI entry point creates the bridge in CapacitorView.swift.
# Older scaffolds used Main.storyboard; support either location safely.
swiftui_view = File.join(app_dir, 'CapacitorView.swift')
storyboard = File.join(app_dir, 'Base.lproj', 'Main.storyboard')
if File.file?(swiftui_view)
  source = File.read(swiftui_view)
  if source.include?('CAPBridgeViewController()')
    source = source.sub('CAPBridgeViewController()', 'ReWatchViewController()')
  elsif !source.include?('ReWatchViewController()')
    abort 'Could not locate the Capacitor bridge in CapacitorView.swift'
  end
  File.write(swiftui_view, source)
elsif File.file?(storyboard)
  xml = File.read(storyboard)
  if xml.include?('customClass="CAPBridgeViewController"')
    xml = xml.gsub(/customClass="CAPBridgeViewController"(?: customModule="[^"]+")?(?: customModuleProvider="[^"]+")?/, 'customClass="ReWatchViewController" customModule="App" customModuleProvider="target"')
  elsif !xml.include?('customClass="ReWatchViewController"')
    abort 'Could not locate the Capacitor bridge in Main.storyboard'
  end
  File.write(storyboard, xml)
else
  abort 'Missing CapacitorView.swift and Main.storyboard'
end

app_group = project.main_group.find_subpath('App', true)
source_phase = app.source_build_phase
%w[ReWatchInboxPlugin.swift ReWatchViewController.swift ReWatchShareQueue.swift ReWatchShareLink.swift].each do |name|
  reference = app_group.files.find { |f| f.path == name } || app_group.new_file(name)
  source_phase.add_file_reference(reference) unless source_phase.files_references.include?(reference)
end

app.build_configurations.each do |config|
  config.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'App/ReWatch.entitlements'
end

unless project.targets.any? { |t| t.name == 'ShareExtension' }
  ext = project.new_target(:app_extension, 'ShareExtension', :ios, nil)
  ext.product_reference.name = 'ShareExtension.appex'
  ext.product_reference.path = 'ShareExtension.appex'

  target_group = project.main_group.find_subpath('ShareExtension', true)
  target_group.path = 'ShareExtension'
  %w[ShareViewController.swift ReWatchShareQueue.swift ReWatchShareLink.swift].each do |name|
    reference = target_group.new_file(name)
    ext.source_build_phase.add_file_reference(reference)
  end
  ext.build_configurations.each do |config|
    settings = config.build_settings
    settings['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.rewatch.app.share'
    settings['PRODUCT_NAME'] = 'ShareExtension'
    settings['PRODUCT_MODULE_NAME'] = 'ShareExtension'
    settings['MARKETING_VERSION'] = '0.1.0'
    settings['CURRENT_PROJECT_VERSION'] = '1'
    settings['INFOPLIST_FILE'] = 'ShareExtension/Info.plist'
    settings['GENERATE_INFOPLIST_FILE'] = 'NO'
    settings['CODE_SIGN_ENTITLEMENTS'] = 'ShareExtension/ReWatchShare.entitlements'
    settings['IPHONEOS_DEPLOYMENT_TARGET'] = '16.0'
    settings['SWIFT_VERSION'] = '5.0'
    settings['TARGETED_DEVICE_FAMILY'] = '1,2'
    settings['SKIP_INSTALL'] = 'YES'
    settings['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
    settings['SWIFT_EMIT_LOC_STRINGS'] = 'YES'
    settings['CODE_SIGN_STYLE'] = 'Automatic'
  end

  # Ensure the containing application actually includes ShareExtension.appex.
  phase = app.new_copy_files_build_phase('Embed App Extensions')
  phase.dst_subfolder_spec = '13' # PlugIns
  phase.add_file_reference(ext.product_reference, true)
  app.add_dependency(ext)
end

# Never regenerate signing secrets. App Groups are declared but require Apple entitlements
# when signed by a paid team; simulator builds do not require a provisioning profile.
project.save
puts 'ReWatch iOS: share extension target, App Groups and bridge plugin integrated.'
