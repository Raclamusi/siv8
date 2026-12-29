# Siv3D for Web v0.8

## System requirements

| Platform | Development OS | Build tools | App deployment target |
| --- | --- | --- | --- |
| Web | &mdash; | Emscripten 6, CMake, and Ninja | Web browsers that support WebAssembly SIMD |

## How to build and test

```bash
cd Web
emcmake cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build

emrun --browser chrome build/Siv3DTest.html
```
