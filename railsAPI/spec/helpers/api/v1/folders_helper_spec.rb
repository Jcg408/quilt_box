require 'rails_helper'

RSpec.describe Api::V1::FoldersHelper, type: :helper do
  it 'exists as a helper module for the folders API' do
    expect(described_class).to be_a(Module)
  end
end
