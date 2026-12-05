import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import {
  Box,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material';
import type { McqQuestion } from '../types';
import { RichText } from './RichText';

export interface McqQuestionCardProps {
  question: McqQuestion;
  indexNumber: number;
  selectedOption?: number;
  isMissing: boolean;
  isGraded: boolean;
  onSelect: (optionIdx: number) => void;
}

export function McqQuestionCard({
  question,
  indexNumber,
  selectedOption,
  isMissing,
  isGraded,
  onSelect,
}: McqQuestionCardProps) {
  const isCorrect = isGraded && selectedOption === question.correct;

  return (
    <Card
      id={`card-${question.id}`}
      sx={(theme) => {
        const tv = theme.vars ?? theme;
        const borderColor = isMissing
          ? tv.palette.error.main
          : isGraded
            ? isCorrect
              ? tv.palette.success.main
              : tv.palette.error.main
            : tv.palette.divider;

        return {
          height: '100%',
          borderRadius: 2,
          borderColor,
          borderWidth: isMissing || isGraded ? 2 : 1,
        };
      }}
    >
      <CardContent sx={{ p: { xs: 2.25, sm: 2.75 }, '&:last-child': { pb: { xs: 2.25, sm: 2.75 } } }}>
        <Stack spacing={1.75}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
              Question {indexNumber}
            </Typography>
            <Chip size="small" label={question.topic} variant="outlined" sx={{ fontSize: '0.75rem' }} />
          </Stack>

          <Typography id={`q-title-${question.id}`} variant="h3" component="h3" sx={{ fontSize: '1.02rem' }}>
            <RichText text={question.question} />
          </Typography>

          <RadioGroup
            className="options-group"
            name={`mcq-${question.id}`}
            aria-labelledby={`q-title-${question.id}`}
            value={selectedOption !== undefined ? String(selectedOption) : ''}
            onChange={(e) => onSelect(Number(e.target.value))}
          >
            <Stack spacing={1}>
              {question.options.map((opt, optIdx) => {
                const isSelected = selectedOption === optIdx;
                const isRightOption = optIdx === question.correct;

                return (
                  <FormControlLabel
                    key={optIdx}
                    value={String(optIdx)}
                    control={<Radio size="small" />}
                    label={
                      <Typography variant="body2" sx={{ color: 'text.primary', py: 0.25 }}>
                        <RichText text={opt} />
                      </Typography>
                    }
                    sx={(theme) => {
                      const tv = theme.vars ?? theme;
                      let bgcolor = 'transparent';
                      let borderColor = tv.palette.divider;

                      if (isGraded) {
                        if (isRightOption) {
                          bgcolor = tv.palette.semantic.api.soft;
                          borderColor = tv.palette.semantic.api.border;
                        } else if (isSelected && !isRightOption) {
                          bgcolor = tv.palette.semantic.warn.soft;
                          borderColor = tv.palette.semantic.warn.border;
                        }
                      } else if (isSelected) {
                        bgcolor = tv.palette.semantic.edge.soft;
                        borderColor = tv.palette.semantic.edge.border;
                      }

                      return {
                        m: 0,
                        px: 1.25,
                        py: 0.75,
                        borderRadius: 1.5,
                        border: `1px solid ${borderColor}`,
                        bgcolor,
                        alignItems: 'flex-start',
                        '& .MuiRadio-root': { mt: -0.25 },
                      };
                    }}
                  />
                );
              })}
            </Stack>
          </RadioGroup>

          {isMissing && (
            <Typography variant="caption" color="error" sx={{ fontWeight: 600 }}>
              Please select an answer before grading.
            </Typography>
          )}

          {isGraded && (
            <Box
              id={`feedback-${question.id}`}
              sx={(theme) => {
                const pal = (theme.vars ?? theme).palette.semantic[isCorrect ? 'api' : 'warn'];
                return {
                  p: 1.5,
                  borderRadius: 1.5,
                  border: `1px solid ${pal.border}`,
                  bgcolor: pal.soft,
                };
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                {isCorrect ? (
                  <CheckCircleOutlinedIcon color="success" fontSize="small" sx={{ mt: 0.2 }} />
                ) : (
                  <CancelOutlinedIcon color="error" fontSize="small" sx={{ mt: 0.2 }} />
                )}
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                  <Box component="strong" sx={{ mr: 0.5 }}>
                    {isCorrect ? 'Correct:' : 'Review:'}
                  </Box>
                  <RichText text={question.explanation} />
                </Typography>
              </Stack>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
