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

float MSDF_SampleDistance(const vec2 uv)
{
	return MSDF_Median(texture(Texture0, uv).rgb);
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

//
//	Functions
//
void main()
{
	float textThreshold = g_sdfParam.x;
	float outlineThreshold = g_sdfParam.y;
	vec2 shadowOffsetTexels = g_sdfParam.zw;

	MSDFState state = MSDF_Init(UV);
	float sampledDistance = MSDF_SampleDistance(UV);

	float outlineAlpha = MSDF_OutlineCoverage(sampledDistance, outlineThreshold, state.coverageScale);
	float textAlpha = MSDF_Coverage(sampledDistance, textThreshold, state.coverageScale);

	vec2 shadowOffsetUV = (shadowOffsetTexels * state.invTextureSize);
	float shadowDistance = MSDF_SampleDistance(UV - shadowOffsetUV);
	float shadowAlpha = MSDF_OutlineCoverage(shadowDistance, outlineThreshold, state.coverageScale);

	vec4 colorPMA = MSDF_OutlinedColor(ColorPMA, g_sdfOutlineColorPMA, textAlpha, outlineAlpha);
	float shadowCoverage = clamp((shadowAlpha * (1.0 - outlineAlpha)), 0.0, 1.0);
	vec4 shadowPMA = (g_sdfShadowColorPMA * shadowCoverage);

	vec4 finalPMA = (colorPMA + shadowPMA);

	FragColor = s3d_applyColorAdd(finalPMA, g_colorAdd);
}
