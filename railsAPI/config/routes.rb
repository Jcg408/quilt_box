Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # API routes with clean helper names
  scope :api, defaults: { format: :json } do
    scope :v1, module: "api/v1" do
      resources :designs do
        member do
          get "export/png", to: "designs#export_png", as: "export_png"
          get "export/svg", to: "designs#export_svg", as: "export_svg"
          get "export/template", to: "designs#export_template", as: "export_template"
        end
      end
    end
  end

  # Defines the root path route ("/")
  # root "posts#index"
end
