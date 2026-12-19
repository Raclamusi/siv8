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
//	Textures
//
uniform sampler2D Texture0;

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

//
//	Siv3D Functions
//
vec4 s3d_applyColorAdd(const vec4 colorPMA, const vec4 colorAdd)
{
	return (colorPMA + (colorAdd * colorPMA.a));
}

vec4 s3d_premultiplyAlpha(const vec4 color)
{
	return vec4((color.rgb * color.a), color.a);
}

//
//	MSDF
//
const float MSDF_PixelRange = 16.0;
const float MSDF_TextThreshold = 0.5;

struct MSDFState
{
	vec2 invTextureSize;
	float coverageScale;
	float texelScale;
};

MSDFState MSDF_Init(const vec2 uv)
{
	vec2 textureSize = vec2(textureSize(Texture0, 0));

	MSDFState state;
	state.invTextureSize = (1.0 / textureSize);

	// Combine atlas dimensions and UV derivatives before taking the reciprocal.
	vec2 screenPixelRange = ((0.5 * MSDF_PixelRange) / (textureSize * fwidth(uv)));
	float range = (screenPixelRange.x + screenPixelRange.y);
	state.coverageScale = max(1.0, range);
	state.texelScale = (range / MSDF_PixelRange);

	return state;
}

float MSDF_Median(const float r, const float g, const float b)
{
	return max(min(r, g), min(max(r, g), b));
}

float MSDF_Median(const vec3 rgb)
{
	return MSDF_Median(rgb.r, rgb.g, rgb.b);
}

float MSDF_Coverage(const float sampledDistance, const float threshold, const float coverageScale)
{
	return clamp(((sampledDistance - threshold) * coverageScale + 0.5), 0.0, 1.0);
}

float MSDF_OutlineCoverage(const float sampledDistance, const float threshold, const float coverageScale)
{
	// Reserve half a screen pixel for AA at the outer distance limit without dividing by coverageScale.
	return clamp(min(((sampledDistance - threshold) * coverageScale + 0.5), (sampledDistance * coverageScale)), 0.0, 1.0);
}

vec4 MSDF_OutlinedColor(const vec4 textPMA, const vec4 outlinePMA, const float textAlpha, const float outlineAlpha)
{
	return ((textPMA * textAlpha) + (outlinePMA * clamp((outlineAlpha - textAlpha), 0.0, 1.0)));
}

float MSDF_RoundCoverage(const vec4 sampleValue, const float width, const MSDFState state)
{
	float sharp = MSDF_Coverage(MSDF_Median(sampleValue.rgb), MSDF_TextThreshold, state.coverageScale);
	float scale = max(1.0, (24.0 * state.texelScale));
	float rounded = MSDF_OutlineCoverage(sampleValue.a, ((16.0 - width) / 24.0), scale);

	// The two contours may disagree at corners. Approach the sharp contour continuously at zero width.
	return clamp(rounded, sharp, (sharp + width * state.texelScale));
}

//
//	Functions
//
void main()
{
	MSDFState state = MSDF_Init(UV);
	vec4 colorMulPMA = s3d_premultiplyAlpha(g_patternBackgroundColorMul);
	vec4 glyph = texture(Texture0, UV);
	float textAlpha = MSDF_Coverage(MSDF_Median(glyph.rgb), g_sdfParam.x, state.coverageScale);
	float outlineAlpha = MSDF_RoundCoverage(glyph, g_sdfParam.y, state);
	vec4 colorPMA = MSDF_OutlinedColor(ColorPMA, (g_sdfOutlineColorPMA * colorMulPMA), textAlpha, outlineAlpha);

	vec2 shadowUV = (UV - g_sdfParam.zw * state.invTextureSize);
	float shadowAlpha = MSDF_RoundCoverage(texture(Texture0, shadowUV), g_sdfParam.y, state);
	colorPMA += (g_sdfShadowColorPMA * colorMulPMA * (shadowAlpha * (1.0 - outlineAlpha)));

	FragColor = s3d_applyColorAdd(colorPMA, g_colorAdd);
}
