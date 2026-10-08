require 'rails_helper'

RSpec.describe BlockDesignPayloadSerializer do
  describe 'frontend payload format' do
    it 'serializes block design keys to camelCase for the frontend' do
      design = BlockDesign.new(
        id: 'design-123',
        name: 'Log Cabin',
        canvas_data: {
          shapes: [{
            id: 'shape-1',
            type: 'rectangle',
            x: 10,
            y: 20,
            width: 30,
            height: 40,
            fillType: 'color',
            fill: '#ffffff',
            stroke: '#000000',
            strokeWidth: 2,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            locked: false,
            aspectRatioLocked: true
          }]
        },
        settings: { width: 200, height: 200, gridMode: 'dots', snapToGrid: true },
        metadata: { savedAt: '2026-01-01T00:00:00Z' }
      )

      payload = described_class.new(design).as_json

      expect(payload).to include(:canvasData)
      expect(payload).not_to include(:canvas_data)
      expect(payload[:canvasData]).to eq({
        shapes: [{
          id: 'shape-1',
          type: 'rectangle',
          x: 10,
          y: 20,
          width: 30,
          height: 40,
          fillType: 'color',
          fill: '#ffffff',
          stroke: '#000000',
          strokeWidth: 2,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          locked: false,
          aspectRatioLocked: true
        }]
      })
      expect(payload).to include(:settings)
      expect(payload[:settings]).to include(:gridMode)
      expect(payload).to include(:metadata)
      expect(payload[:metadata]).to include(:savedAt)
    end
  end
end
