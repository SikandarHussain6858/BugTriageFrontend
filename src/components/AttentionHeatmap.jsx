import  { useState } from 'react';
import './AttentionHeatmap.css';

export const AttentionHeatmap = ({ attentionData }) => {
  const [hoveredToken, setHoveredToken] = useState(null);

  if (!attentionData || !attentionData.tokens || !attentionData.weights) {
    return <div className="heatmap-empty">No attention data available</div>;
  }

  const { tokens, weights } = attentionData;
  
  // Filter out <pad> tokens
  const filteredTokens = tokens
    .map((token, idx) => ({ token, weight: weights[idx], originalIdx: idx }))
    .filter(item => item.token !== '<pad>');

  // Find max weight for normalization (only from non-pad tokens)
  const filteredWeights = filteredTokens.map(item => item.weight);
  const maxWeight = Math.max(...filteredWeights);
  const minWeight = Math.min(...filteredWeights);

  return (
    <div className="attention-heatmap-container">
      <div className="heatmap-legend">
        <span>Low relevance</span>
        <div className="gradient-bar"></div>
        <span>High relevance</span>
      </div>

      <div className="heatmap-tokens">
        {filteredTokens.map(({ token, weight, originalIdx }) => {
          const rawWeight = weight;
          // Normalize weight to 0-1 range for opacity
          // If all weights are equal, set to 0.5. Otherwise normalize.
          const normalizedWeight = maxWeight === minWeight ? 0.5 : (rawWeight - minWeight) / (maxWeight - minWeight);

          // Enhanced visual scaling: lower bound opacity so text is readable, upper bound is fully opaque cyan
          // Adjust background color based on weight
          const backgroundColor = `rgba(0, 217, 255, ${Math.max(0.05, normalizedWeight)})`;
          const textColor = normalizedWeight > 0.5 ? '#000' : 'var(--text-primary)';

          // Clean up BPE tokens for display
          let displayToken = token;
          if (displayToken.startsWith('Ġ')) {
            displayToken = ' ' + displayToken.substring(1);
          } else if (displayToken === '<s>' || displayToken === '</s>') {
            displayToken = `[${displayToken.replace(/[<>]/g, '')}]`;
          }

          return (
            <div
              key={originalIdx}
              className="token-wrapper"
              onMouseEnter={() => setHoveredToken({ token: displayToken, weight: rawWeight, index: originalIdx })}
              onMouseLeave={() => setHoveredToken(null)}
            >
              <span 
                className="attention-token"
                style={{ backgroundColor, color: textColor }}
              >
                {displayToken}
              </span>
            </div>
          );
        })}
      </div>

      {hoveredToken && (
        <div className="heatmap-tooltip">
          <span className="tooltip-token">"{hoveredToken.token.trim()}"</span>
          <span className="tooltip-weight">Weight: {hoveredToken.weight.toFixed(4)}</span>
        </div>
      )}
    </div>
  );
};
