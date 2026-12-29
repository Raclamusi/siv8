cmake_minimum_required(VERSION 3.26)

project(Siv3D_Web
    VERSION 0.8.0
    LANGUAGES C CXX
)

if (NOT CMAKE_CONFIGURATION_TYPES AND
    NOT CMAKE_NO_BUILD_TYPE AND
    NOT CMAKE_BUILD_TYPE AND
    CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR
)
    message(STATUS "[!] Setting build type to 'Release' as none was specified.")
    set(CMAKE_BUILD_TYPE Release)
endif()

include(GNUInstallDirs)

set(SIV3D_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../Siv3D")
set(SIV3D_TP_DIR "${SIV3D_DIR}/src/ThirdParty")
set(SIV3D_LIBDIR "${SIV3D_DIR}/lib/Web/wasm")
set(SIV3D_INSTALL_LIBDIR "$<INSTALL_PREFIX>/${CMAKE_INSTALL_LIBDIR}/Siv3D")

set(SIV3D_C_CXX_FLAGS
    -msimd128
    -fexceptions
)
set(SIV3D_PRIVATE_C_CXX_FLAGS
    -Wall
    -Wextra
    -Wno-deprecated-declarations
    -Wno-unused-parameter
    -Wno-unused-template
    -fcolor-diagnostics
)
set(SIV3D_PREPROCESSOR_DEFINITIONS
    _XM_NO_INTRINSICS_
    $<$<CONFIG:Debug>:_DEBUG>
)
set(SIV3D_PRIVATE_PREPROCESSOR_DEFINITIONS
    SIV3D_LIBRARY_BUILD
    # ZSTD_MULTITHREAD
    ONIG_STATIC
    MUPARSER_STATIC
    SK_RELEASE
    SK_ENABLE_OPTIMIZE_SIZE
    SK_DISABLE_TRACING
    SK_DISABLE_EFFECT_DESERIALIZATION
    LUNASVG_BUILD_STATIC
    OSC_HOST_LITTLE_ENDIAN
    R8B_PFFFT_DOUBLE
    TOML11_COMPILE_SOURCES
    _UNICODE
)
set(SIV3D_EXE_LINKER_FLAGS
    -fexceptions
    --use-port=harfbuzz
    --use-port=libpng
    --use-port=zlib
    -sUSE_GLFW=3
    -sFULL_ES3
    -sMIN_WEBGL_VERSION=2
    -sMAX_WEBGL_VERSION=2
    -sALLOW_MEMORY_GROWTH=1
)

file(GLOB_RECURSE SIV3D_INTERNAL_SOURCES CONFIGURE_DEPENDS
    "${SIV3D_DIR}/src/Siv3D/*.cpp"
    "${SIV3D_DIR}/src/Siv3D/Physics2D/P2Box2D.c"
    "${SIV3D_DIR}/src/Siv3D-Platform/Web/Siv3D/*.cpp"
    "${SIV3D_DIR}/src/Siv3D-Platform/macOS_Linux/Siv3D/*.cpp"
)
file(GLOB_RECURSE SIV3D_TP_SOURCES CONFIGURE_DEPENDS
    "${SIV3D_TP_DIR}/absl/*.cc"
    "${SIV3D_TP_DIR}/bc7enc_rdo/*.cpp"
    "${SIV3D_TP_DIR}/bc7f/*.cpp"
    "${SIV3D_TP_DIR}/box2d/src/*.c"
    "${SIV3D_TP_DIR}/double-conversion/*.cc"
    "${SIV3D_TP_DIR}/easyexif/*.cpp"
    "${SIV3D_TP_DIR}/fmt/*.cc"
    "${SIV3D_TP_DIR}/lunasvg/*.cpp"
    "${SIV3D_TP_DIR}/MikkTSpace/*.c"
    "${SIV3D_TP_DIR}/miniaudio/*.c"
    "${SIV3D_TP_DIR}/msdfgen/*.cpp"
    "${SIV3D_TP_DIR}/muparser/*.cpp"
    "${SIV3D_TP_DIR}/Oniguruma/ascii.c"
    "${SIV3D_TP_DIR}/Oniguruma/onig_init.c"
    "${SIV3D_TP_DIR}/Oniguruma/reg*.c"
    "${SIV3D_TP_DIR}/Oniguruma/st.c"
    "${SIV3D_TP_DIR}/Oniguruma/unicode.c"
    "${SIV3D_TP_DIR}/Oniguruma/unicode_fold[1-3]_key.c"
    "${SIV3D_TP_DIR}/Oniguruma/unicode_unfold_key.c"
    "${SIV3D_TP_DIR}/Oniguruma/utf32_le.c"
    "${SIV3D_TP_DIR}/oscpack/ip/IpEndpointName.cpp"
    "${SIV3D_TP_DIR}/oscpack/ip/posix/*.cpp"
    "${SIV3D_TP_DIR}/oscpack/osc/*.cpp"
    "${SIV3D_TP_DIR}/PFFFT/*.c"
    "${SIV3D_TP_DIR}/plutovg/*.c"
    "${SIV3D_TP_DIR}/serial_cpp/serial.cc"
    "${SIV3D_TP_DIR}/serial_cpp/impl/unix.cc"
    "${SIV3D_TP_DIR}/simdutf/*.cpp"
    "${SIV3D_TP_DIR}/skia/modules/*.cc"
    "${SIV3D_TP_DIR}/skia/src/base/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/codec/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/colorfilters/SkBlendModeColorFilter.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/colorfilters/SkColorFilterBase.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/colorfilters/SkComposeColorFilter.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/colorfilters/SkRuntimeColorFilter.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/colorfilters/SkWorkingFormatColorFilter.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/imagefilters/SkBlendImageFilter.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/imagefilters/SkBlurImageFilter.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/imagefilters/SkCropImageFilter.cpp"
    "${SIV3D_TP_DIR}/skia/src/effects/SkBlenders.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkImage.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkImage_Base.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkImage_Lazy.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkImage_Raster.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkImage_RasterFactories.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkRescaleAndReadPixels.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkSurface.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkSurface_Base.cpp"
    "${SIV3D_TP_DIR}/skia/src/image/SkSurface_Raster.cpp"
    "${SIV3D_TP_DIR}/skia/src/opts/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/pathops/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/ports/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/sfnt/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/shaders/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/sksl/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/text/*.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkCharToGlyphCache.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkCustomTypeface.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkDashPath.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkJSON.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkJSONWriter.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkMatrix22.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkParse.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkPatchUtils.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkShadowUtils.cpp"
    "${SIV3D_TP_DIR}/skia/src/utils/SkTextUtils.cpp"
    "${SIV3D_TP_DIR}/toml11/*.cpp"
    "${SIV3D_TP_DIR}/wuffs/*.cpp"
    "${SIV3D_TP_DIR}/zstd/*.c"
)
list(REMOVE_ITEM SIV3D_TP_SOURCES
    "${SIV3D_TP_DIR}/skia/src/base/SkBase64.cpp"
    "${SIV3D_TP_DIR}/skia/src/base/SkTime.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkAnnotation.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkATrace.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkClipStackDevice.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkDataTable.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkDistanceFieldGen.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkDocument.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkFontStream.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkMD5.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkOverdrawCanvas.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkSLTypeShared.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkTypeface_remote.cpp"
    "${SIV3D_TP_DIR}/skia/src/core/SkYUVMath.cpp"
    "${SIV3D_TP_DIR}/skia/src/ports/SkDebug_win.cpp"
    "${SIV3D_TP_DIR}/skia/src/ports/SkOSFile_win.cpp"
    "${SIV3D_TP_DIR}/skia/src/shaders/SkCoordClampShader.cpp"
    "${SIV3D_TP_DIR}/skia/src/shaders/SkGainmapShader.cpp"
    "${SIV3D_TP_DIR}/skia/src/shaders/SkPerlinNoiseShaderImpl.cpp"
)
set_source_files_properties(
    "${SIV3D_TP_DIR}/skia/src/core/SkWriteBuffer.cpp" PROPERTIES
    COMPILE_DEFINITIONS SK_DISABLE_LEGACY_PNG_WRITEBUFFER
)
set_source_files_properties(
    "${SIV3D_TP_DIR}/Oniguruma/unicode.c" PROPERTIES
    COMPILE_OPTIONS -Wno-missing-field-initializers
)
file(GLOB _siv3d_physics2d_sources CONFIGURE_DEPENDS "${SIV3D_DIR}/src/Siv3D/Physics2D/*.cpp")
set_source_files_properties(
    ${_siv3d_physics2d_sources} PROPERTIES
    INCLUDE_DIRECTORIES "${SIV3D_TP_DIR}/box2d/include"
    COMPILE_OPTIONS "-ffp-contract=off"
)
set_source_files_properties(
    "${SIV3D_DIR}/src/Siv3D/Physics2D/P2Box2D.c" PROPERTIES
    INCLUDE_DIRECTORIES "${SIV3D_TP_DIR}/box2d/include;${SIV3D_TP_DIR}/box2d/src"
    COMPILE_OPTIONS "-ffp-contract=off"
)
file(GLOB _box2d_sources CONFIGURE_DEPENDS "${SIV3D_TP_DIR}/box2d/src/*.c")
set_source_files_properties(
    ${_box2d_sources} PROPERTIES
    INCLUDE_DIRECTORIES "${SIV3D_TP_DIR}/box2d/include"
    COMPILE_OPTIONS "-ffp-contract=off;-mavx2"
)
set(_siv3d_tp_libdir "$<BUILD_INTERFACE:${SIV3D_LIBDIR}>$<INSTALL_INTERFACE:${SIV3D_INSTALL_LIBDIR}>")
set(SIV3D_TP_LIBRARIES
    "${_siv3d_tp_libdir}/libjpeg-turbo/libturbojpeg.a"
    "${_siv3d_tp_libdir}/opencv/libopencv_core.a"
    "${_siv3d_tp_libdir}/opencv/libopencv_imgproc.a"
)
file(GLOB_RECURSE SIV3D_JSLIBS CONFIGURE_DEPENDS
    "${SIV3D_DIR}/src/Siv3D-Platform/Web/Siv3D/*.js"
)

add_library(Siv3D STATIC
    ${SIV3D_INTERNAL_SOURCES}
    ${SIV3D_TP_SOURCES}
)
add_library(Siv3D::Siv3D ALIAS Siv3D)
target_compile_features(Siv3D PUBLIC cxx_std_23)
set_target_properties(Siv3D PROPERTIES
    C_EXTENSIONS ON
    CXX_EXTENSIONS OFF
    CXX_STANDARD_REQUIRED ON
    DEBUG_POSTFIX "d"
)
target_compile_options(Siv3D
    PUBLIC  ${SIV3D_C_CXX_FLAGS}
    PRIVATE ${SIV3D_PRIVATE_C_CXX_FLAGS}
)
target_compile_definitions(Siv3D
    PUBLIC  ${SIV3D_PREPROCESSOR_DEFINITIONS}
    PRIVATE ${SIV3D_PRIVATE_PREPROCESSOR_DEFINITIONS}
)
target_include_directories(Siv3D
    PUBLIC
        "$<BUILD_INTERFACE:${SIV3D_DIR}/include>"
        "$<BUILD_INTERFACE:${SIV3D_DIR}/include/ThirdParty>"
        "$<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}/Siv3D>"
        "$<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}/Siv3D/ThirdParty>"
    PRIVATE
        "${SIV3D_DIR}/src"
        "${SIV3D_DIR}/src/Siv3D-Platform/Web"
        "${SIV3D_DIR}/src/Siv3D-Platform/macOS_Linux"
        "${SIV3D_TP_DIR}"
        "${SIV3D_TP_DIR}/skia"
        "${SIV3D_DIR}/src/ThirdParty-prebuilt"
        "${SIV3D_DIR}/src/ThirdParty-prebuilt/freetype"
        "${CMAKE_CURRENT_SOURCE_DIR}/../Dependencies/boost_1_88_0"
)
target_link_options(Siv3D INTERFACE
    ${SIV3D_EXE_LINKER_FLAGS}
    "$<BUILD_INTERFACE:--js-library=${CMAKE_CURRENT_BINARY_DIR}/libSiv3D.js>"
    "$<INSTALL_INTERFACE:--js-library=${SIV3D_INSTALL_LIBDIR}/libSiv3D.js>"
)
target_link_libraries(Siv3D INTERFACE
    ${SIV3D_TP_LIBRARIES}
)

add_custom_command(
    OUTPUT libSiv3D.js
    COMMAND cat ${SIV3D_JSLIBS} > libSiv3D.js
    DEPENDS ${SIV3D_JSLIBS}
)
add_custom_target(Siv3DJSLib DEPENDS libSiv3D.js)
add_dependencies(Siv3D Siv3DJSLib)

if(NOT EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/../Dependencies/boost_1_88_0/boost/version.hpp")
    message(STATUS "[!] Boost not found. Downloading...")
    file(DOWNLOAD
        https://archives.boost.io/release/1.88.0/source/boost_1_88_0.tar.bz2
        "${CMAKE_BINARY_DIR}/boost_1_88_0.tar.bz2"
        EXPECTED_HASH SHA256=46d9d2c06637b219270877c9e16155cbd015b6dc84349af064c088e9b5b12f7b
    )
    file(ARCHIVE_EXTRACT
        INPUT "${CMAKE_BINARY_DIR}/boost_1_88_0.tar.bz2"
        DESTINATION "${CMAKE_CURRENT_SOURCE_DIR}/../Dependencies"
        PATTERNS "boost_1_88_0/boost/*"
    )
endif()

if(NOT EXISTS "${SIV3D_LIBDIR}/libjpeg-turbo/libturbojpeg.a")
    message(STATUS "[!] libjpeg-turbo not found. It will be built automatically.")
    set(_libjpeg_turbo_c_flags
        ${SIV3D_C_CXX_FLAGS}
        ${SIV3D_PRIVATE_C_CXX_FLAGS}
    )
    list(JOIN _libjpeg_turbo_c_flags " " _libjpeg_turbo_c_flags_string)
    include(ExternalProject)
    ExternalProject_Add(libjpeg-turbo
        GIT_REPOSITORY https://github.com/libjpeg-turbo/libjpeg-turbo.git
        GIT_TAG 3.1.4.1
        GIT_SHALLOW TRUE
        UPDATE_DISCONNECTED TRUE
        CMAKE_ARGS
            "-DCMAKE_TOOLCHAIN_FILE=${CMAKE_TOOLCHAIN_FILE}"  # Forward it from emcmake
            -DCMAKE_BUILD_TYPE=Release
            "-DCMAKE_C_FLAGS=${_libjpeg_turbo_c_flags_string}"
            -DWITH_SIMD=OFF  # No Wasm SIMD support in libjpeg-turbo
            -DWITH_TOOLS=OFF
            -DENABLE_SHARED=OFF
        INSTALL_COMMAND "${CMAKE_COMMAND}" -E copy_if_different
            "<BINARY_DIR>/libturbojpeg.a"
            "${SIV3D_LIBDIR}/libjpeg-turbo/"
        INSTALL_BYPRODUCTS
            "${SIV3D_LIBDIR}/libjpeg-turbo/libturbojpeg.a"
    )
    add_dependencies(Siv3D libjpeg-turbo)
endif()

if(NOT EXISTS "${SIV3D_LIBDIR}/opencv/libopencv_core.a" OR
   NOT EXISTS "${SIV3D_LIBDIR}/opencv/libopencv_imgproc.a")
    message(STATUS "[!] OpenCV not found. It will be built automatically.")
    set(_opencv_c_cxx_flags
        ${SIV3D_C_CXX_FLAGS}
        ${SIV3D_PRIVATE_C_CXX_FLAGS}
        -Wno-deprecated-pragma
        "-Wno-#pragma-messages"
    )
    list(JOIN _opencv_c_cxx_flags " " _opencv_c_cxx_flags_string)
    include(ExternalProject)
    ExternalProject_Add(opencv
        GIT_REPOSITORY https://github.com/opencv/opencv.git
        GIT_TAG 4.10.0
        GIT_SHALLOW TRUE
        UPDATE_DISCONNECTED TRUE
        CMAKE_ARGS
            "-DCMAKE_TOOLCHAIN_FILE=${CMAKE_TOOLCHAIN_FILE}"  # Forward it from emcmake
            -DCMAKE_BUILD_TYPE=Release
            "-DCMAKE_C_FLAGS=${_opencv_c_cxx_flags_string}"
            "-DCMAKE_CXX_FLAGS=${_opencv_c_cxx_flags_string}"
            -DBUILD_LIST=core,imgproc
            -DBUILD_opencv_apps=OFF -DBUILD_DOCS=OFF -DBUILD_EXAMPLES=OFF
            -DBUILD_PACKAGE=OFF -DBUILD_PERF_TESTS=OFF -DBUILD_TESTS=OFF
            -DBUILD_SHARED_LIBS=OFF -DENABLE_PIC=OFF
            -DWITH_PTHREADS_PF=OFF
            -DCPU_BASELINE='' -DCPU_DISPATCH=''  # Use Wasm SIMD instead of SSE/AVX
            -DCV_TRACE=OFF
            -DWITH_1394=OFF -DWITH_ADE=OFF -DWITH_FFMPEG=OFF
            -DWITH_GSTREAMER=OFF -DWITH_GTK=OFF -DWITH_IPP=OFF
            -DWITH_JASPER=OFF -DWITH_OPENJPEG=OFF -DWITH_JPEG=OFF
            -DWITH_WEBP=OFF -DWITH_PNG=OFF -DWITH_TIFF=OFF
            -DWITH_V4L=OFF -DWITH_OPENCL=OFF -DWITH_OPENCLAMDFFT=OFF
            -DWITH_OPENCLAMDBLAS=OFF -DWITH_VA=OFF -DWITH_VA_INTEL=OFF
            -DWITH_LAPACK=OFF -DWITH_ITT=OFF -DWITH_PROTOBUF=OFF
            -DWITH_IMGCODEC_HDR=OFF -DWITH_IMGCODEC_SUNRASTER=OFF -DWITH_IMGCODEC_PXM=OFF
            -DWITH_IMGCODEC_PFM=OFF -DWITH_OBSENSOR=OFF -DWITH_FLATBUFFERS=OFF
        INSTALL_COMMAND "${CMAKE_COMMAND}" -E copy_if_different
            "<BINARY_DIR>/lib/libopencv_core.a"
            "<BINARY_DIR>/lib/libopencv_imgproc.a"
            "${SIV3D_LIBDIR}/opencv/"
        INSTALL_BYPRODUCTS
            "${SIV3D_LIBDIR}/opencv/libopencv_core.a"
            "${SIV3D_LIBDIR}/opencv/libopencv_imgproc.a"
    )
    add_dependencies(Siv3D opencv)
endif()

install(
    TARGETS Siv3D
    EXPORT Siv3DExport
    RUNTIME DESTINATION "${CMAKE_INSTALL_BINDIR}"
    LIBRARY DESTINATION "${CMAKE_INSTALL_LIBDIR}"
    ARCHIVE DESTINATION "${CMAKE_INSTALL_LIBDIR}"
)
install(
    EXPORT Siv3DExport
    FILE Siv3DConfig.cmake
    NAMESPACE Siv3D::
    EXPORT_LINK_INTERFACE_LIBRARIES
    DESTINATION "${CMAKE_INSTALL_LIBDIR}/cmake/Siv3D"
)
install(
    FILES "${SIV3D_DIR}/include/Siv3D.hpp"
    DESTINATION "${CMAKE_INSTALL_INCLUDEDIR}/Siv3D"
)
install(
    DIRECTORY "${SIV3D_DIR}/include/Siv3D" "${SIV3D_DIR}/include/ThirdParty"
    DESTINATION "${CMAKE_INSTALL_INCLUDEDIR}/Siv3D"
)
install(
    DIRECTORY "${SIV3D_LIBDIR}"
    DESTINATION "${CMAKE_INSTALL_LIBDIR}/Siv3D"
)
install(
    FILES "${CMAKE_CURRENT_BINARY_DIR}/libSiv3D.js"
    DESTINATION "${CMAKE_INSTALL_LIBDIR}/Siv3D"
)

file(GLOB SIV3D_TEST_SOURCES CONFIGURE_DEPENDS
    "${CMAKE_CURRENT_SOURCE_DIR}/../Test/*.cpp"
)
add_executable(Siv3DTest
    # ${SIV3D_TEST_SOURCES}
    "${CMAKE_CURRENT_SOURCE_DIR}/App/Main.cpp"
)
target_include_directories(Siv3DTest PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}/../Test
)
target_link_libraries(Siv3DTest PRIVATE Siv3D)
target_link_options(Siv3DTest PRIVATE
    --emrun
    -g2
    -sASYNCIFY=1
    "--shell-file=${CMAKE_CURRENT_SOURCE_DIR}/App/Templates/Embeddable/web-player.html"
    # "--preload-file=${CMAKE_CURRENT_SOURCE_DIR}/../Test/data@/data"
    "--preload-file=${CMAKE_CURRENT_SOURCE_DIR}/App/resources@/resources"
    "--preload-file=${CMAKE_CURRENT_SOURCE_DIR}/App/example@/example"
    -Wl,--no-gc-sections
)
set_target_properties(Siv3DTest PROPERTIES
    SUFFIX ".html"
)

set(SIV3D_ASYNCIFY_IMPORTS
    invoke_v
    invoke_vi
)

function(target_add_listed_link_options target option_name)
    set(option_list ${ARGN})
    list(TRANSFORM option_list REPLACE ".+" "'\\0'")
    string(REPLACE ";" "," option_list "${option_list}")
    target_link_options(${target} PRIVATE -s${option_name}=[${option_list}])
endfunction()

function(target_asyncify_imports target)
    target_add_listed_link_options(${target} "ASYNCIFY_IMPORTS" ${ARGN})
endfunction()

target_asyncify_imports(Siv3DTest ${SIV3D_ASYNCIFY_IMPORTS})

if(BUILD_TESTING)
    enable_testing()
    add_test(
        NAME Test
        COMMAND emrun Siv3DTest.html
        WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
    )
endif()
