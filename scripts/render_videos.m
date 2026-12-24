#import <AVFoundation/AVFoundation.h>
#import <CoreGraphics/CoreGraphics.h>
#import <CoreMedia/CoreMedia.h>
#import <CoreVideo/CoreVideo.h>
#import <Foundation/Foundation.h>
#include <math.h>

static const int WIDTH = 1920;
static const int HEIGHT = 1080;
static const int FPS = 24;

typedef enum {
    THEME_ATTRACT,
    THEME_INTRO,
    THEME_EXPERIMENT,
    THEME_QUESTION,
    THEME_EXPLANATION,
    THEME_GALLERY,
    THEME_INTELLIGENCE,
    THEME_VACCINE,
    THEME_ETHICS,
    THEME_FINAL
} SceneTheme;

static void drawFrame(CGContextRef ctx, double t, double progress, SceneTheme theme) {
    CGFloat w = (CGFloat)WIDTH;
    CGFloat h = (CGFloat)HEIGHT;
    CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();

    BOOL isMedical = (theme == THEME_VACCINE);
    CGFloat comps1[4] = { isMedical ? 0.06 : 0.17, isMedical ? 0.16 : 0.08, isMedical ? 0.34 : 0.36, 1.0 };
    CGFloat comps2[4] = { 0.04, 0.06, 0.18, 1.0 };
    CGColorRef c1 = CGColorCreate(cs, comps1);
    CGColorRef c2 = CGColorCreate(cs, comps2);
    NSArray *colors = @[ (__bridge id)c1, (__bridge id)c2 ];
    CGFloat locs[2] = { 0.0, 1.0 };
    CGGradientRef grad = CGGradientCreateWithColors(cs, (__bridge CFArrayRef)colors, locs);
    CGContextDrawRadialGradient(ctx, grad, CGPointMake(w * 0.5, h * 0.45), 40, CGPointMake(w * 0.5, h * 0.5), w * 0.7, kCGGradientDrawsAfterEndLocation);
    CGGradientRelease(grad);
    CGColorRelease(c1);
    CGColorRelease(c2);

    // Holographic floor grid
    CGContextSetRGBStrokeColor(ctx, 0.0, 0.83, 1.0, 0.16);
    CGContextSetLineWidth(ctx, 2.0);
    for (int i = 0; i <= 10; i++) {
        CGFloat y = h * 0.72 + i * 32.0;
        CGContextMoveToPoint(ctx, 0, y);
        CGContextAddLineToPoint(ctx, w, y);
    }
    CGContextStrokePath(ctx);

    // Flashing lab lights for DNA experiment
    if (theme == THEME_EXPERIMENT) {
        CGFloat flash = 0.12 + 0.18 * fabs(sin(t * 7.0));
        CGContextSetRGBFillColor(ctx, 1.0, 0.48, 0.1, flash);
        CGContextFillEllipseInRect(ctx, CGRectMake(w * 0.5 - 380, h * 0.5 - 380, 760, 760));
    }

    // Rotating DNA double helix
    CGFloat cx = w * 0.5;
    CGFloat cy = h * 0.48;
    CGFloat shakeX = (theme == THEME_EXPERIMENT && progress > 0.35 && progress < 0.85) ? (CGFloat)(sin(t * 45.0) * 14.0) : 0.0;

    for (int i = 0; i < 18; i++) {
        double frac = (double)i / 17.0;
        CGFloat y = cy - 260.0 + frac * 520.0;
        double phase = t * 3.2 + frac * 5.0;
        CGFloat xOff = (CGFloat)(sin(phase) * 110.0);
        CGFloat r = 11.0;

        CGContextSetRGBStrokeColor(ctx, 0.85, 0.95, 1.0, 0.35);
        CGContextSetLineWidth(ctx, 4.0);
        CGContextMoveToPoint(ctx, cx - xOff + shakeX, y);
        CGContextAddLineToPoint(ctx, cx + xOff + shakeX, y);
        CGContextStrokePath(ctx);

        CGContextSetRGBFillColor(ctx, 0.0, 0.83, 1.0, 0.85);
        CGContextFillEllipseInRect(ctx, CGRectMake(cx - xOff + shakeX - r, y - r, r * 2, r * 2));

        if (isMedical) {
            CGContextSetRGBFillColor(ctx, 0.18, 0.9, 0.61, 0.85);
        } else {
            CGContextSetRGBFillColor(ctx, 1.0, 0.83, 0.15, 0.85);
        }
        CGContextFillEllipseInRect(ctx, CGRectMake(cx + xOff + shakeX - r, y - r, r * 2, r * 2));
    }

    // Theme overlays
    if (theme == THEME_ETHICS) {
        CGFloat pulse = (CGFloat)(240.0 + 40.0 * sin(t * 4.0));
        CGContextSetRGBStrokeColor(ctx, 1.0, 0.83, 0.15, 0.45);
        CGContextSetLineWidth(ctx, 5.0);
        CGContextStrokeEllipseInRect(ctx, CGRectMake(cx - pulse, cy - pulse, pulse * 2, pulse * 2));
    } else if (theme == THEME_EXPLANATION || theme == THEME_INTELLIGENCE || theme == THEME_GALLERY) {
        CGFloat ringR = (CGFloat)(260.0 + 25.0 * sin(t * 2.5));
        CGContextSetRGBStrokeColor(ctx, 0.0, 0.83, 1.0, 0.38);
        CGContextSetLineWidth(ctx, 4.0);
        CGContextStrokeEllipseInRect(ctx, CGRectMake(cx - ringR, cy - ringR, ringR * 2, ringR * 2));
    } else if (theme == THEME_FINAL || (theme == THEME_EXPERIMENT && progress > 0.72)) {
        CGFloat palette[4][3] = { {1.0, 0.83, 0.15}, {0.0, 0.83, 1.0}, {1.0, 0.48, 0.1}, {0.18, 0.9, 0.61} };
        for (int p = 0; p < 28; p++) {
            CGFloat px = (CGFloat)((p * 73) % WIDTH);
            CGFloat py = (CGFloat)fmod((double)((p * 137) % HEIGHT) + t * 240.0, (double)HEIGHT);
            int ci = p % 4;
            CGContextSetRGBFillColor(ctx, palette[ci][0], palette[ci][1], palette[ci][2], 0.9);
            CGContextFillRect(ctx, CGRectMake(px, h - py, 14, 22));
        }
    }

    CGColorSpaceRelease(cs);
}

static BOOL renderVideo(NSString *outDir, NSString *filename, double durationSec, SceneTheme theme) {
    NSString *path = [outDir stringByAppendingPathComponent:filename];
    [[NSFileManager defaultManager] removeItemAtPath:path error:nil];
    NSURL *url = [NSURL fileURLWithPath:path];

    NSError *err = nil;
    AVAssetWriter *writer = [AVAssetWriter assetWriterWithURL:url fileType:AVFileTypeMPEG4 error:&err];
    if (!writer) { NSLog(@"Writer error: %@", err); return NO; }

    NSDictionary *settings = @{
        AVVideoCodecKey: AVVideoCodecTypeH264,
        AVVideoWidthKey: @(WIDTH),
        AVVideoHeightKey: @(HEIGHT),
        AVVideoCompressionPropertiesKey: @{
            AVVideoAverageBitRateKey: @(2200000),
            AVVideoProfileLevelKey: AVVideoProfileLevelH264MainAutoLevel
        }
    };
    AVAssetWriterInput *input = [AVAssetWriterInput assetWriterInputWithMediaType:AVMediaTypeVideo outputSettings:settings];
    input.expectsMediaDataInRealTime = NO;

    NSDictionary *attrs = @{
        (NSString *)kCVPixelBufferPixelFormatTypeKey: @(kCVPixelFormatType_32BGRA),
        (NSString *)kCVPixelBufferWidthKey: @(WIDTH),
        (NSString *)kCVPixelBufferHeightKey: @(HEIGHT)
    };
    AVAssetWriterInputPixelBufferAdaptor *adaptor = [AVAssetWriterInputPixelBufferAdaptor assetWriterInputPixelBufferAdaptorWithAssetWriterInput:input sourcePixelBufferAttributes:attrs];

    [writer addInput:input];
    [writer startWriting];
    [writer startSessionAtSourceTime:kCMTimeZero];

    int totalFrames = (int)(durationSec * FPS);
    CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();

    for (int f = 0; f < totalFrames; f++) {
        while (!input.isReadyForMoreMediaData) {
            [NSThread sleepForTimeInterval:0.005];
        }
        CVPixelBufferRef pb = NULL;
        CVPixelBufferPoolCreatePixelBuffer(NULL, adaptor.pixelBufferPool, &pb);
        if (pb) {
            CVPixelBufferLockBaseAddress(pb, 0);
            void *base = CVPixelBufferGetBaseAddress(pb);
            CGContextRef ctx = CGBitmapContextCreate(base, WIDTH, HEIGHT, 8, CVPixelBufferGetBytesPerRow(pb), cs, kCGImageAlphaPremultipliedFirst | kCGBitmapByteOrder32Little);
            if (ctx) {
                double t = (double)f / (double)FPS;
                drawFrame(ctx, t, t / durationSec, theme);
                CGContextRelease(ctx);
            }
            CVPixelBufferUnlockBaseAddress(pb, 0);
            CMTime pts = CMTimeMake(f, FPS);
            [adaptor appendPixelBuffer:pb withPresentationTime:pts];
            CVPixelBufferRelease(pb);
        }
    }

    CGColorSpaceRelease(cs);
    [input markAsFinished];
    dispatch_semaphore_t sem = dispatch_semaphore_create(0);
    [writer finishWritingWithCompletionHandler:^{ dispatch_semaphore_signal(sem); }];
    dispatch_semaphore_wait(sem, DISPATCH_TIME_FOREVER);

    printf("RENDERED %s (%d frames)\n", [filename UTF8String], totalFrames);
    return writer.status == AVAssetWriterStatusCompleted;
}

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        NSString *outDir = @"/Users/sakthi/.gemini/antigravity/scratch/dna-lab/src/assets/video";
        [[NSFileManager defaultManager] createDirectoryAtPath:outDir withIntermediateDirectories:YES attributes:nil error:nil];

        struct { const char *name; double dur; SceneTheme theme; } specs[] = {
            { "vid_s1_attract.mp4", 6.0, THEME_ATTRACT },
            { "vid_s2_intro.mp4", 6.0, THEME_INTRO },
            { "vid_s3_experiment.mp4", 8.0, THEME_EXPERIMENT },
            { "vid_s4_question.mp4", 5.0, THEME_QUESTION },
            { "vid_s5_explanation.mp4", 7.0, THEME_EXPLANATION },
            { "vid_s6_transform.mp4", 5.0, THEME_GALLERY },
            { "vid_s7_intelligence.mp4", 6.0, THEME_INTELLIGENCE },
            { "vid_s8_vaccine.mp4", 6.0, THEME_VACCINE },
            { "vid_s9_ethics.mp4", 5.0, THEME_ETHICS },
            { "vid_s10_final.mp4", 6.0, THEME_FINAL },
        };

        for (int i = 0; i < 10; i++) {
            if (!renderVideo(outDir, [NSString stringWithUTF8String:specs[i].name], specs[i].dur, specs[i].theme)) {
                return 1;
            }
        }
        printf("ALL_10_MP4_VIDEOS_RENDERED\n");
    }
    return 0;
}
