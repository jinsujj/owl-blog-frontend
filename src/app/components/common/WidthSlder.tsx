import { useState } from "react";
import styled from "styled-components";

interface WidthSliderProps {
	defaultWidth: number;
	onWidthChange: (width: number) => void;
}

const SliderContainer = styled.div`
	font-size: 12px;
  width: 220px;
  margin: 20px auto;
  padding: 10px 12px;
  border: 1px solid rgba(127, 127, 127, 0.2);
  border-radius: 10px;
  background: rgba(127, 127, 127, 0.08);
  color: #8a8a93;
  backdrop-filter: blur(8px);
  opacity: 0.6;
  transition: opacity 0.15s ease;
	z-index: inherit;

  &:hover {
    opacity: 1;
  }
`;

const Label = styled.label`
  font-weight: 600;
  margin-bottom: 4px;
  display: block;
	user-select: none;
	pointer-events: none;
`;

const SliderWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const Slider = styled.input`
  flex: 1;
`;

const Value = styled.span`
  margin-left: 10px;
  white-space: nowrap;
`;

const WidthSlider: React.FC<WidthSliderProps> = ({defaultWidth, onWidthChange}) => {
	const [sliderValue, setSliderValue] = useState<number>(defaultWidth);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newWidth = parseInt(e.target.value, 10);
		setSliderValue(newWidth);
		onWidthChange(newWidth);
	};

	return (
		<SliderContainer>
      <Label>본문 폭</Label>
      <SliderWrapper>
        <Slider
          type="range"
          min="600"
          max="1400"
          value={sliderValue}
          onChange={handleChange}
        />
        <Value>{sliderValue}px</Value>
      </SliderWrapper>
    </SliderContainer>
	)
}

export default WidthSlider;