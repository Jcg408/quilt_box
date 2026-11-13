Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # API routes with clean helper names
  scope :api, defaults: { format: :json } do
    scope :v1, module: "api/v1" do
      resources :users, only: [ :create ]
      resource :user, only: [ :update ]
      resource :session, only: [ :create, :show, :destroy ]
      resource :csrf_token, only: [ :show ], controller: "csrf_tokens"
      resources :password_resets, only: [ :create ]

      resources :block_designs, only: %i[index show create update destroy] do
        member do
          get "export/png", to: "block_designs#export_png", as: "export_png"
          get "export/svg", to: "block_designs#export_svg", as: "export_svg"
          get "export/template", to: "block_designs#export_template", as: "export_template"
        end
      end

      resources :quilt_designs, only: %i[index show create update destroy]

      resources :folders, only: [:index, :show, :create, :update, :destroy]
      resources :items, only: [:index, :show, :create, :update, :destroy]
      resources :feedback_messages, only: [:create]
      resources :prospects, only: [:index, :create, :destroy] do
        member do
          post :send_invitation
        end
      end
    end
  end

end
