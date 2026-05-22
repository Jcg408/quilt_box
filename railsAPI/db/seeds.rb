# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

puts "Seeding database..."

# Clear existing designs (development only)
Design.destroy_all if Rails.env.development?

# Sample Quilt Block Design - "Simple Four Patch"
Design.create!(
  name: "Simple Four Patch",
  description: "A basic four-patch quilt block pattern with squares and triangles",
  notes: "This is a sample design created during database setup. Feel free to modify or delete.",
  canvas_data: {
    shapes: [
      # Top-left square (blue)
      {
        id: 1,
        type: "square",
        x: 100,
        y: 100,
        width: 400,
        height: 400,
        fill: "#4a90e2",
        stroke: "#0c4d70",
        strokeWidth: 1,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        locked: false
      },
      # Top-right square (coral)
      {
        id: 2,
        type: "square",
        x: 500,
        y: 100,
        width: 400,
        height: 400,
        fill: "#ff6b6b",
        stroke: "#0c4d70",
        strokeWidth: 1,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        locked: false
      },
      # Bottom-left square (yellow)
      {
        id: 3,
        type: "square",
        x: 100,
        y: 500,
        width: 400,
        height: 400,
        fill: "#ffd93d",
        stroke: "#0c4d70",
        strokeWidth: 1,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        locked: false
      },
      # Bottom-right square (green)
      {
        id: 4,
        type: "square",
        x: 500,
        y: 500,
        width: 400,
        height: 400,
        fill: "#6bcf7f",
        stroke: "#0c4d70",
        strokeWidth: 1,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        locked: false
      },
      # Center circle (white with stroke)
      {
        id: 5,
        type: "circle",
        x: 500,
        y: 500,
        radius: 150,
        fill: "#ffffff",
        stroke: "#0c4d70",
        strokeWidth: 2,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        locked: false
      }
    ]
  },
  settings: {
    blockWidth: 10,
    blockHeight: 10,
    showGrid: true,
    gridSize: 100,
    seamAllowance: 0.25
  },
  metadata: {
    created_with: "QuiltBox Editor",
    version: "1.0",
    category: "Traditional Blocks",
    difficulty: "Beginner",
    tags: ["four-patch", "geometric", "basic"]
  }
)

# Sample Quilt Block Design - "Half-Square Triangle"
Design.create!(
  name: "Half-Square Triangle Block",
  description: "Classic HST pattern using triangular shapes",
  notes: "Demonstrates triangle and wedge shapes",
  canvas_data: {
    shapes: [
      # Left triangle (purple)
      {
        id: 1,
        type: "wedge",
        x: 300,
        y: 500,
        radius: 400,
        angle: 90,
        fill: "#9b59b6",
        stroke: "#0c4d70",
        strokeWidth: 1,
        rotation: 180,
        scaleX: 1,
        scaleY: 1,
        locked: false
      },
      # Right triangle (teal)
      {
        id: 2,
        type: "wedge",
        x: 700,
        y: 500,
        radius: 400,
        angle: 90,
        fill: "#1abc9c",
        stroke: "#0c4d70",
        strokeWidth: 1,
        rotation: 270,
        scaleX: 1,
        scaleY: 1,
        locked: false
      }
    ]
  },
  settings: {
    blockWidth: 10,
    blockHeight: 10,
    showGrid: true,
    gridSize: 100,
    seamAllowance: 0.25
  },
  metadata: {
    created_with: "QuiltBox Editor",
    version: "1.0",
    category: "Traditional Blocks",
    difficulty: "Beginner",
    tags: ["HST", "triangle", "two-color"]
  }
)

puts "✅ Created #{Design.count} sample designs"
Design.all.each do |design|
  puts "  - #{design.name} (#{design.canvas_data['shapes']&.count || 0} shapes)"
end
