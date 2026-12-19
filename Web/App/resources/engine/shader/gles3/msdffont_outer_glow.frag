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

//
//	Functions
//
void main()
{
	MSDFState state = MSDF_Init(UV);
	vec4 glyph = texture(Texture0, UV);
	float textAlpha = MSDF_Coverage(MSDF_Median(glyph.rgb), MSDF_TextThreshold, state.coverageScale);
	float signedDistance = (24.0 * glyph.a - 16.0);
	float falloff = clamp((1.0 + signedDistance * g_sdfParam.y), 0.0, 1.0);
	float glowAlpha = (falloff * falloff * clamp((g_sdfParam.x * state.texelScale), 0.0, 1.0) * (1.0 - textAlpha));

	vec4 glowColorPMA = (g_sdfOutlineColorPMA * s3d_premultiplyAlpha(g_patternBackgroundColorMul));
	vec4 colorPMA = ((ColorPMA * textAlpha) + (glowColorPMA * glowAlpha));

	FragColor = s3d_applyColorAdd(colorPMA, g_colorAdd);
}
