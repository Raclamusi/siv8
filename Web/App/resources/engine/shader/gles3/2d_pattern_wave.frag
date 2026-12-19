#version 300 es

//-----------------------------------------------
//
//	This file is part of the Siv3D Engine.
//
//	Copyright (c) 2008-2026 Ryo Suzuki
//	Copyright (c) 2016-2026 OpenSiv3D Project
//
//	Licensed under the MIT License.
//
//-----------------------------------------------

precision mediump float;

//
// PSInput
//
in vec4 ColorPMA;
in vec2 UV;

//
//	PSOutput
//
layout(location = 0) out vec4 FragColor;

//
//	Constant Buffer
//
layout(std140) uniform PSConstants0 // PSConstants2D
{
	vec4 g_patternBackgroundColorMul;
	vec4 g_colorAdd;
	vec4 g_sdfParam;
	vec4 g_sdfOutlineColorPMA;
	vec4 g_sdfShadowColorPMA;
};

layout(std140) uniform PSConstants1 // PSEffectConstants2D
{
	mat2x4 g_patternUVTransform;
	vec4 g_patternBackgroundColor;
	vec4 g_patternExtraParams;
};

//
//	Siv3D Functions
//
vec2 s3d_transformPoint2D(const vec2 position, const mat2x4 transform)
{
	vec2 translation = transform[0].zw;
	vec2 basisX = transform[0].xy;
	vec2 basisY = transform[1].xy;
	return (translation + (position.x * basisX) + (position.y * basisY));
}

vec4 s3d_applyColorAdd(const vec4 colorPMA, const vec4 colorAdd)
{
	return (colorPMA + (colorAdd * colorPMA.a));
}

vec4 s3d_premultiplyAlpha(const vec4 color)
{
	return vec4((color.rgb * color.a), color.a);
}

//
//	Functions
//
vec4 Pattern_BackgroundColorPMA()
{
	return s3d_premultiplyAlpha(g_patternBackgroundColor * g_patternBackgroundColorMul);
}

vec2 Pattern_UVTransform(const vec2 drawingPosition)
{
	return s3d_transformPoint2D(drawingPosition, g_patternUVTransform);
}

float Pattern_BandCoverage(const float width, const float distance2, const float footprint)
{
	float inv = (1.0 / min(footprint, 1.0));
	float ramp = (0.5 + 0.5 * (width - distance2) * inv);
	// A pixel can contain at most one band's width and at most one gap's width.
	float lower = clamp((1.0 - (1.0 - width) * inv), 0.0, 1.0);
	float upper = clamp((width * inv), 0.0, 1.0);
	return min(upper, max(lower, ramp));
}

void main()
{
	float normalizedThickness = g_patternUVTransform[1].z; // thickness / pitch
	float normalizedAmplitude = g_patternUVTransform[1].w; // amplitude / pitch
	float slopeAmplitude = g_patternExtraParams.x; // 2 * pi * amplitude / wavelength

	vec2 drawingPosition = UV;
	vec2 patternUV = Pattern_UVTransform(drawingPosition);
	float phase = (6.28318530718 * patternUV.x);
	float waveCoord = (patternUV.y - normalizedAmplitude * sin(phase) + 0.5);
	float slope = (slopeAmplitude * cos(phase));
	// First-order normal-width correction, not an exact distance to the sine curve.
	float width = clamp((normalizedThickness * sqrt(1.0 + slope * slope)), 0.0, 1.0);
	// Differentiate before wrapping; zero amplitude uses the Stripe filter.
	float fw = fwidth(waveCoord);
	float value = abs(2.0 * fract(waveCoord) - 1.0);
	float coverage = Pattern_BandCoverage(width, value, fw);
	vec4 primary = ColorPMA;
	vec4 background = Pattern_BackgroundColorPMA();

	FragColor = s3d_applyColorAdd(mix(background, primary, coverage), g_colorAdd);
}
