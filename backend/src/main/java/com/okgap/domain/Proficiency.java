package com.okgap.domain;

public enum Proficiency {
    UNAWARE(0), BEGINNER(1), INTERMEDIATE(2), ADVANCED(3), EXPERT(4);

    private final int level;
    Proficiency(int level) { this.level = level; }
    public int level() { return level; }
}
