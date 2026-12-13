#version 300 es
precision highp float;
precision highp int;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform int uMode; // 0 final (march steps), 1 distance field slice, 2 normals, 3 ambient occlusion

out vec4 outColor;

// Raymarching
const int maxSteps = 64;
const float maxDistance = 10.0;
const float surfaceThreshold = 0.0008; // Scaled by ray distance
const float stepScale = 0.9; // The ripple makes the SDF inexact, so step a bit short

// Controls
const float mouseAttraction = 1.1;

// Colors (brand blue and green from app.css)
const vec3 colorPrimary = vec3(0.161, 0.502, 0.725);
const vec3 colorAccent = vec3(0.180, 0.800, 0.440);
const vec3 colorCore = vec3(0.010, 0.020, 0.032);

float smoothUnion(float a, float b, float k)
{
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}

float sphere(vec3 origin, float radius, vec3 pos)
{
    return length(pos - origin) - radius;
}

float ellipsoid(vec3 origin, vec3 size, vec3 pos)
{
    return length((pos - origin) / size) - 1.0;
}

float ripple(vec3 pos, vec3 origin, float frequency, float amplitude, float speed)
{
    float d = length(pos - origin);
    return sin(frequency * d - speed * uTime) * amplitude;
}

float computeSDF(vec3 pos)
{
    vec2 attractionPoint = uMouse * mouseAttraction;
    attractionPoint.x *= uResolution.x / uResolution.y;

    float s1 = ellipsoid(vec3(0.2 * sin(uTime * 0.55), 0.0, 0.5), vec3(2.0, 1.3, 1.0), pos);
    float s2 = sphere(vec3(cos(uTime * 0.45), sin(uTime * 0.45), 0.5), 0.6, pos);
    float s3 = sphere(vec3(-1.0, 0.8 * sin(uTime + 0.1), 0.0), 0.7, pos);
    float s4 = sphere(vec3(0.8, 0.6 * cos(uTime * 0.77), 0.5), 0.8, pos);
    float s5 = sphere(vec3(attractionPoint, 0.1), 0.7, pos)
        + ripple(pos, vec3(attractionPoint, 0.7), 50.0, 0.012, 7.0);

    float d = s1;
    d = smoothUnion(d, s3, 0.7);
    d = smoothUnion(d, s2, 0.7);
    d = smoothUnion(d, s4, 0.7);
    d = smoothUnion(d, s5, 0.7);
    return d;
}

// Tetrahedron technique: 4 SDF evaluations instead of 6 for central differences
vec3 computeNormal(vec3 pos)
{
    const float h = 0.001;
    const vec2 k = vec2(1.0, -1.0);
    return normalize(
        k.xyy * computeSDF(pos + k.xyy * h) +
        k.yyx * computeSDF(pos + k.yyx * h) +
        k.yxy * computeSDF(pos + k.yxy * h) +
        k.xxx * computeSDF(pos + k.xxx * h));
}

// Samples the SDF along the normal: where it is closer than expected, something occludes
float computeOcclusion(vec3 pos, vec3 normal)
{
    float occlusion = 0.0;
    float weight = 1.0;
    for (int i = 0; i < 5; i++)
    {
        float h = 0.02 + 0.15 * float(i) / 4.0;
        occlusion += (h - computeSDF(pos + h * normal)) * weight;
        weight *= 0.85;
    }
    return clamp(1.0 - 2.0 * occlusion, 0.0, 1.0);
}

// Few steps (the flat middle of the blob) stay dark so the hero text stays readable; rays that
// graze the silhouette need many steps and light up the outline
vec3 heatmap(float t)
{
    vec3 color = mix(colorCore, colorPrimary, smoothstep(0.0, 0.35, t));
    color = mix(color, colorAccent, smoothstep(0.35, 0.7, t));
    return mix(color, vec3(1.0), smoothstep(0.7, 1.0, t));
}

// A slice through the distance field on the plane z = 0.5: bands of equal distance, outside in
// blue, inside in green, the surface itself as a bright line
vec4 distanceSlice(vec2 uv)
{
    // At the slice depth (4.5 from the camera) uv maps to world space by the same factor
    float d = computeSDF(vec3(uv * 4.5, 0.5));
    vec3 color = d > 0.0 ? colorPrimary : colorAccent;
    color *= 1.0 - exp(-4.0 * abs(d));
    color *= 0.75 + 0.25 * cos(60.0 * d);
    color = mix(color, vec3(1.0), 1.0 - smoothstep(0.0, 0.015, abs(d)));
    // Fades out far from the blob, and stays dim inside where the hero text sits
    float alpha = d > 0.0 ? 0.7 * exp(-0.6 * d) : 0.3;
    return vec4(color * alpha, alpha);
}

// On portrait screens the blob is sized by the narrow width, so it ends up shorter than the hero
// text and its bright outline cuts through the headline. Stretching the view vertically makes the
// blob taller there, so the text stays inside its dark middle. Landscape screens are unaffected.
vec2 portraitStretch()
{
    float aspect = uResolution.y / uResolution.x;
    return vec2(1.0, 1.0 + 0.8 * smoothstep(1.4, 2.2, aspect));
}

void main()
{
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
    uv /= portraitStretch();

    // Output is premultiplied alpha, the page background shows through
    if (uMode == 1)
    {
        outColor = distanceSlice(uv);
        return;
    }

    vec3 rayOrigin = vec3(0.0, 0.0, 5.0);
    vec3 rayDir = normalize(vec3(uv, -1.0));

    float t = 0.0;
    bool hit = false;
    vec3 pos = rayOrigin;

    int steps = 0;
    for (steps = 0; steps < maxSteps; steps++)
    {
        pos = rayOrigin + rayDir * t;
        float d = computeSDF(pos);
        if (d < surfaceThreshold * t)
        {
            hit = true;
            break;
        }

        t += d * stepScale;
        if (t > maxDistance)
            break;
    }

    if (uMode == 0)
    {
        float heat = float(steps) / float(maxSteps);
        float alpha = clamp(heat * 2.5, 0.0, 1.0);
        outColor = vec4(heatmap(heat) * alpha, alpha);
        return;
    }

    if (!hit)
    {
        outColor = vec4(0.0);
        return;
    }

    // Debug passes, dimmed because the hero text sits on top
    vec3 normal = computeNormal(pos);
    if (uMode == 2)
    {
        outColor = vec4((normal * 0.5 + 0.5) * 0.6, 1.0);
        return;
    }

    float occlusion = computeOcclusion(pos, normal);
    outColor = vec4(vec3(0.04 + 0.4 * occlusion), 1.0);
}
