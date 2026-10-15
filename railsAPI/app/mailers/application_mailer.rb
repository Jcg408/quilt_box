class ApplicationMailer < ActionMailer::Base
  default from: "#{ENV.fetch("MAILER_DEFAULT_FROM_NAME", "QuiltBox")} <#{ENV.fetch("MAILER_FROM_ADDRESS", "info@quiltbox.space")}>"
  default reply_to: ENV.fetch("MAILER_REPLY_TO_ADDRESS", ENV.fetch("MAILER_FROM_ADDRESS", "info@quiltbox.space"))
  layout "mailer"
end
