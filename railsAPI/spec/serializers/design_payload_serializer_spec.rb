require 'rails_helper'

RSpec.describe DesignPayloadSerializer do
  let(:valid_shape) do
    {
      id: 1,
      type: 'rectangle',
      x: 100,
      y: 100,
      width: 50,
      height: 50,
      fillType: 'color',
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 2,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      locked: false,
      aspectRatioLocked: true
    }
  end

  let(:valid_payload) do
    {
      canvas_data: {
        shapes: [valid_shape]
      },
      settings: {
        width: 800,
        height: 800,
        gridMode: 'dots',
        snapToGrid: true
      },
      metadata: {
        savedAt: Time.now.iso8601
      }
    }
  end

  it 'is valid for a supported shape type with required fields' do
    serializer = described_class.new(valid_payload)

    expect(serializer).to be_valid
  end

  it 'rejects unsupported shape types' do
    invalid_payload = valid_payload.deep_dup
    invalid_payload[:canvas_data][:shapes][0][:type] = 'unsupported'

    serializer = described_class.new(invalid_payload)

    expect(serializer).not_to be_valid
    expect(serializer.errors[:canvas_data]).to include('shape at index 0 has invalid type')
  end

  it 'rejects missing numeric shape fields' do
    invalid_payload = valid_payload.deep_dup
    invalid_payload[:canvas_data][:shapes][0].delete(:width)

    serializer = described_class.new(invalid_payload)

    expect(serializer).not_to be_valid
    expect(serializer.errors[:canvas_data]).to include('shape at index 0 must include numeric width')
  end

  it 'rejects invalid points for line shapes' do
    line_payload = valid_payload.deep_dup
    line_payload[:canvas_data][:shapes] = [
      {
        id: 2,
        type: 'line',
        x: 100,
        y: 100,
        points: ['invalid', 0, 10, 20],
        fillType: 'color',
        fill: '#ffffff',
        stroke: '#000000',
        strokeWidth: 2,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        locked: false,
        aspectRatioLocked: true
      }
    ]

    serializer = described_class.new(line_payload)

    expect(serializer).not_to be_valid
    expect(serializer.errors[:canvas_data]).to include('shape at index 0 has invalid points')
  end
end
