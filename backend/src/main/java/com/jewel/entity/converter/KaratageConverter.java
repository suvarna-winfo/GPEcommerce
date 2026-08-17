package com.jewel.entity.converter;

import com.jewel.entity.enums.Karatage;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/** Maps Karatage enum (K18/K22/K24) to/from the Postgres label ("18K"/"22K"/"24K"). */
@Converter(autoApply = true)
public class KaratageConverter implements AttributeConverter<Karatage, String> {

    @Override
    public String convertToDatabaseColumn(Karatage attribute) {
        return attribute == null ? null : attribute.getLabel();
    }

    @Override
    public Karatage convertToEntityAttribute(String dbData) {
        if (dbData == null) {
            return null;
        }
        for (Karatage k : Karatage.values()) {
            if (k.getLabel().equals(dbData)) {
                return k;
            }
        }
        throw new IllegalArgumentException("Unknown karatage value: " + dbData);
    }
}
