import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import {
  Alert,
  Avatar,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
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
    <Card id={`card-${question.id}`} elevation={1} sx={{ height: '100%' }}>
      <CardHeader
        avatar={<Avatar aria-hidden="true">{indexNumber}</Avatar>}
        title={`Question ${indexNumber}`}
        subheader={question.topic}
        action={
          isGraded ? (
            <Chip
              size="small"
              icon={isCorrect ? <CheckCircleOutlinedIcon /> : <CancelOutlinedIcon />}
              color={isCorrect ? 'success' : 'error'}
              label={isCorrect ? 'Correct' : 'Incorrect'}
            />
          ) : (
            <Chip size="small" label={question.stage} variant="outlined" />
          )
        }
        slotProps={{ title: { variant: 'subtitle2' } }}
      />
      <Divider />
      <CardContent>
        <Stack spacing={2}>
          <Typography id={`q-title-${question.id}`} variant="subtitle1" component="h3">
            <RichText text={question.question} />
          </Typography>

          <FormControl fullWidth error={isMissing}>
            <RadioGroup
              className="options-group"
              name={`mcq-${question.id}`}
              aria-labelledby={`q-title-${question.id}`}
              value={selectedOption !== undefined ? String(selectedOption) : ''}
              onChange={(e) => onSelect(Number(e.target.value))}
            >
              {question.options.map((opt, optIdx) => (
                <FormControlLabel
                  key={optIdx}
                  value={String(optIdx)}
                  control={<Radio />}
                  label={<RichText text={opt} />}
                />
              ))}
            </RadioGroup>
            {isMissing && <FormHelperText>Please select an answer before grading.</FormHelperText>}
          </FormControl>

          {isGraded && (
            <Alert id={`feedback-${question.id}`} severity={isCorrect ? 'success' : 'error'}>
              <strong>{isCorrect ? 'Correct: ' : 'Review: '}</strong>
              <RichText text={question.explanation} />
            </Alert>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
