import { useEffect, useRef } from "react";
import * as d3 from "d3";

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
}

export default function Index() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const data: { nodes: Node[]; links: Link[] } = {
      nodes: [
        { id: "Node 1", group: 1 },
        { id: "Node 2", group: 1 },
        { id: "Node 3", group: 2 },
        { id: "Node 4", group: 2 },
        { id: "Node 5", group: 3 },
      ],
      links: [
        { source: "Node 1", target: "Node 2" },
        { source: "Node 2", target: "Node 3" },
        { source: "Node 3", target: "Node 4" },
        { source: "Node 4", target: "Node 5" },
        { source: "Node 5", target: "Node 1" },
      ],
    };

    const width = 800;
    const height = 600;

    const svg = d3
      .select(svgRef.current)
      .attr("width", width)
      .attr("height", height);

    const simulation = d3
      .forceSimulation<Node>(data.nodes)
      .force(
        "link",
        d3.forceLink<Node, Link>(data.links).id((d) => d.id).distance(150)
      )
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg
      .append("g")
      .selectAll("line")
      .data(data.links)
      .join("line")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 2);

    const node = svg
      .append("g")
      .selectAll("circle")
      .data(data.nodes)
      .join("circle")
      .attr("r", 10)
      .attr("fill", (d) => d3.schemeCategory10[d.group])
      .call(drag(simulation));

    const labels = svg
      .append("g")
      .selectAll("text")
      .data(data.nodes)
      .join("text")
      .attr("dx", 15)
      .attr("dy", ".35em")
      .text((d) => d.id)
      .style("font-size", "12px")
      .style("fill", "#555");

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as Node).x)
        .attr("y1", (d) => (d.source as Node).y)
        .attr("x2", (d) => (d.target as Node).x)
        .attr("y2", (d) => (d.target as Node).y);

      node.attr("cx", (d) => d.x).attr("cy", (d) => d.y);

      labels.attr("x", (d) => d.x).attr("y", (d) => d.y);
    });

    function drag(simulation: d3.Simulation<Node, Link>) {
      function dragstarted(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, d: Node) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      }

      function dragged(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, d: Node) {
        d.fx = event.x;
        d.fy = event.y;
      }

      function dragended(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, d: Node) {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      }

      return d3
        .drag<SVGCircleElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }
  }, []);

  return (
    <div className="chart-container">
      <svg ref={svgRef}></svg>
    </div>
  );
}
