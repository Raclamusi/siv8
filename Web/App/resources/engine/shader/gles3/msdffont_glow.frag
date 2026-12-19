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
//	Functions
//
void main()
{
	float glowExponent = g_sdfParam.x;

	// Keep the original falloff over the outer 8 texels.
	float glowBase = clamp((texture(Texture0, UV).a * 3.0 - 1.0), 0.0, 1.0);
	float glowFactor = pow(abs(glowBase), glowExponent);

	vec4 finalPMA = vec4((ColorPMA.rgb * glowFactor), (ColorPMA.a * glowFactor));

	FragColor = s3d_applyColorAdd(finalPMA, g_colorAdd);
}
