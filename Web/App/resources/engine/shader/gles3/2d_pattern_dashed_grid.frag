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
	float width = g_patternUVTransform[1].z; // thickness / pitch
	float dashRatio = g_patternUVTransform[1].w;
	float dashesPerCell = g_patternExtraParams.x;
	vec2 uv = Pattern_UVTransform(UV);
	vec2 fw = fwidth(uv);
	vec2 lineDistance = abs(2.0 * fract(uv + 0.5) - 1.0);
	vec2 band = vec2(Pattern_BandCoverage(width, lineDistance.x, fw.x),
		Pattern_BandCoverage(width, lineDistance.y, fw.y));

	// Each crossing is a dash center. Filter along the line in dash periods.
	vec2 dashDistance = abs(2.0 * fract(uv * dashesPerCell + 0.5) - 1.0);
	vec2 dash = vec2(Pattern_BandCoverage(dashRatio, dashDistance.x, (fw.x * dashesPerCell)),
		Pattern_BandCoverage(dashRatio, dashDistance.y, (fw.y * dashesPerCell)));
	float coverage = max((band.x * dash.y), (band.y * dash.x));
	vec4 background = Pattern_BackgroundColorPMA();

	FragColor = s3d_applyColorAdd(mix(background, ColorPMA, coverage), g_colorAdd);
}
