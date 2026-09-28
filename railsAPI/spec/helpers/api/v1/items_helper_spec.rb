require 'rails_helper'

RSpec.describe Api::V1::ItemsHelper, type: :helper do
  it 'exists as a helper module for the items API' do
    expect(described_class).to be_a(Module)
  end
end
