Fabricator(:user) do
  last_name "Last"
  first_name "First"
  email { |attrs| "user#{Fabricate.sequence(:email_num)}@example.com" }
  password "Hello12345"
  role :user
end