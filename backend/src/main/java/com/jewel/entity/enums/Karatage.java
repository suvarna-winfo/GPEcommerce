package com.jewel.entity.enums;

public enum Karatage {
    K18("18K"), K22("22K"), K24("24K");

    private final String label;

    Karatage(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
