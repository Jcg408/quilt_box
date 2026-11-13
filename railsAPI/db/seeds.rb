require 'fileutils'

# Load email templates
puts "Loading email templates..."

# Beta invite template
beta_invite_html = File.read(Rails.root.join("../public/email-templates/beta-invite.html"))

EmailTemplate.find_or_create_by!(name: "beta_invite") do |template|
  template.subject = "You're Invited to Try QuiltBox Beta"
  template.html_content = beta_invite_html
  template.active = true
  puts "  ✓ Created beta_invite template"
end
