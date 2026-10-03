require 'rails_helper'

RSpec.describe QuiltDesignPayloadSerializer do
  describe 'parsing and validation' do
    it 'accepts valid JSON string values' do
      payload = described_class.new(
        layout_matrix: '{"cells":[[null,{"block_design_id":"123"}]]}',
      )

      expect(payload).to be_valid
      expect(payload.layout_matrix).to eq({ 'cells' => [[nil, { 'block_design_id' => '123' }]] })
    end

    it 'accepts camelCase block design ids in the layout matrix' do
      payload = described_class.new(
        layout_matrix: { 'cells' => [[{ 'blockDesignId' => '123' }]], 'blocks' => [{ 'row' => 0, 'col' => 0, 'width' => 1, 'height' => 1, 'type' => 'block', 'blockDesignId' => '123' }] },
      )

      expect(payload).to be_valid
    end

    it 'serializes payload keys to camelCase for the frontend' do
      payload = described_class.new(
        layout_matrix: { 'cells' => [[{ 'block_design_id' => '123' }]] },
      )

      expect(payload.as_json).to include(:layoutMatrix)
      expect(payload.as_json[:layoutMatrix]).to eq({
        cells: [[{ blockDesignId: '123' }]],
      })
    end

    it 'rejects non-object layout_matrix values' do
      payload = described_class.new(layout_matrix: '[]')

      expect(payload).not_to be_valid
      expect(payload.errors[:layout_matrix]).to include('must be a JSON object')
    end

    it 'rejects cells that are not a matrix of objects or nulls' do
      payload = described_class.new(layout_matrix: { 'cells' => ['not-a-row'] })

      expect(payload).not_to be_valid
      expect(payload.errors[:layout_matrix]).to include('row 0 must be an array')
    end
  end
end
