import { renderHook, act } from '@testing-library/react';
import { useAppLogic } from '@/hooks/use-app-logic';
import { describe, it, expect, vi } from 'vitest';

// Mock the dependencies
vi.mock('@/hooks/use-image-processing', () => ({
  useImageProcessing: () => ({
    images: [],
    setImages: vi.fn(),
    selectedImage: null,
    selectedImageId: null,
    setSelectedImageId: vi.fn(),
    anyProcessing: false,
    addImages: vi.fn(),
    removeImage: vi.fn(),
    clearAll: vi.fn(),
    loadFromHistory: vi.fn(),
  })
}));

vi.mock('@/hooks/use-history', () => ({
  useHistory: () => ({
    history: [],
    addToHistory: vi.fn(),
    deleteFromHistory: vi.fn(),
  })
}));

vi.mock('@/hooks/use-image-dimensions', () => ({
  useImageDimensions: () => ({ width: 100, height: 100 })
}));

vi.mock('@/hooks/use-paste-handler', () => ({
  usePasteHandler: vi.fn()
}));

describe('useAppLogic', () => {
  it('should initialize with default values', () => {
    const { result } = renderHook(() => useAppLogic());

    expect(result.current.bgService).toBe('removebg');
    expect(result.current.showOriginal).toBe(false);
    expect(result.current.hasImages).toBe(false);
  });

  it('should update bgService', () => {
    const { result } = renderHook(() => useAppLogic());

    act(() => {
      result.current.setBgService('photoroom');
    });

    expect(result.current.bgService).toBe('photoroom');
  });

  it('should toggle showOriginal', () => {
    const { result } = renderHook(() => useAppLogic());

    act(() => {
      result.current.setShowOriginal(true);
    });

    expect(result.current.showOriginal).toBe(true);
  });
});
